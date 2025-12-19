import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileService } from "./file.service";
import { CreateFileDto } from "./dtos/createFile.dto";
// import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { VideoUploadInterceptor } from "../interceptors/videoPath.interceptor";


@ApiTags('File')
@Controller('file')

export class FileController{
    constructor (private readonly fileService: FileService) {}


    @Post('upload')
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: CreateFileDto })
    // @UseInterceptors(FileInterceptor('video'))
    @UseInterceptors(VideoUploadInterceptor)
    async uploadFile(
        @Body() createFileDto: CreateFileDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.fileService.create(createFileDto, file);
    }

    @Get()
    async getAllVideos() {
        return this.fileService.findAll();
    }

    @Get(':id')
    async getVideoById(@Param('id') id: string) {
        return this.fileService.findOne(id);
    }

    @Delete(':id')
    async deleteVideo(@Param('id') id: string) {
        const deleted = await this.fileService.deleteVideo(id);
        if (!deleted) throw new NotFoundException('Video not found');
        return { message: 'Video deleted successfully' };
    }
}


    // @Post()
    // @UseInterceptors(
    // FileInterceptor('thumbnail', {
    //     storage: diskStorage({
    //     destination: './uploads',
    //     filename: (req, file, cb) => {
    //         const uniqueName =
    //         Date.now() + '-' + Math.round(Math.random() * 1e9);
    //         cb(null, uniqueName + extname(file.originalname));
    //     },
    //     }),
    // }),
    // )
    // create(
    // @Body() dto: CreateFileDto,
    // @UploadedFile() file?: Express.Multer.File,
    // ) {
    // return this.fileService.create(dto, file);
    // }

