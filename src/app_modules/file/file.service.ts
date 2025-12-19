import { Injectable } from "@nestjs/common";
import { CreateFileDto } from "./dtos/createFile.dto";
// import { randomUUID } from "crypto";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { File, FileDocument } from "./schema/file.schema";
import { VideoProcessingService } from "../interceptors/videoProcessing.service";
import path from "path";
import fs from 'fs';


@Injectable()
export class FileService{


    constructor(
        @InjectModel(File.name) private fileModel: Model<FileDocument>,
        private readonly videoProcessor: VideoProcessingService,
    ) {}

    async create(createFileDto: CreateFileDto, file: Express.Multer.File) {
        const originalPath = file.path;
        const videoId = file.filename.split('.')[0];
        const outputDir = `uploads/processed/${videoId}`;

        // Convert video
        // await this.videoProcessor.convert(originalPath, outputDir);
        const processed = await this.videoProcessor.processVideo(
            originalPath,
            outputDir,
            );

        // Save all resolutions
        const createdFile = new this.fileModel({
        ...createFileDto,
        thumbnails_img: processed.thumbnail,
        video_url: processed.video_url,
        });

        return createdFile.save();
    }

    async findAll() {
        return this.fileModel.find().select('-__v').lean();
    }

    async findOne(id: string) {
        return this.fileModel.findById(id).select('-__v').lean();
    }

    async deleteVideo(id: string): Promise<boolean> {
        const video = await this.findOne(id);
        if (!video) return false;

        try {
            // 1️⃣ Delete master video file
            if (video.video_url && fs.existsSync(video.video_url)) {
            fs.unlinkSync(video.video_url);
            }

            // 2️⃣ Delete processed folder
            const processedFolder = path.dirname(video.video_url);
            if (fs.existsSync(processedFolder)) {
            fs.rmSync(processedFolder, { recursive: true, force: true });
            }

            // 3️⃣ Delete thumbnail if exists
            if (video.thumbnails_img && fs.existsSync(video.thumbnails_img)) {
            fs.unlinkSync(video.thumbnails_img);
            }
        } catch (err) {
            console.error('Error deleting video files:', err);
        }

        // 4️⃣ Delete document from MongoDB
        await this.fileModel.findByIdAndDelete(id).exec();

        return true;
    }

}

    