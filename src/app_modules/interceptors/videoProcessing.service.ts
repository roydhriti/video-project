import { Injectable } from '@nestjs/common';
// import * as ffmpeg from 'fluent-ffmpeg';
import ffmpeg from 'fluent-ffmpeg';
import * as fs from 'fs';
import * as path from 'path';
import ffmpegPath from 'ffmpeg-static';
import { randomUUID } from 'crypto';
// import { v4 as uuidv4 } from 'uuid';


ffmpeg.setFfmpegPath(ffmpegPath as string);



@Injectable()
export class VideoProcessingService {
  async processVideo(inputPath: string, outputDir: string) {

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // HLS Profiles (YouTube-like)
    const profiles = [
      { label: '250p', scale: '426:240', bitrate: '400k' },
      { label: '720p', scale: '1280:720', bitrate: '2500k' },
      { label: '1080p', scale: '1920:1080', bitrate: '5000k' },
      { label: '4k', scale: '3840:2160', bitrate: '16000k' },
    ];

    //  Generate HLS per resolution
    for (const p of profiles) {
      const resDir = path.join(outputDir, p.label);
      if (!fs.existsSync(resDir)) {
        fs.mkdirSync(resDir, { recursive: true });
      }

      await new Promise<void>((resolve, reject) => {
        ffmpeg(inputPath)
          .videoCodec('libx264')
          .audioCodec('aac')
          .outputOptions([
            `-vf scale=${p.scale}`,
            `-b:v ${p.bitrate}`,
            '-preset fast',
            '-hls_time 4',
            '-hls_playlist_type vod',
            `-hls_segment_filename ${resDir}/seg_%03d.ts`,
          ])
          .output(`${resDir}/playlist.m3u8`)
          .on('end', resolve)
          .on('error', reject)
          .run();
      });
    }

    //  Generate MASTER playlist
    const masterPlaylist = `#EXTM3U
#EXT-X-VERSION:3

#EXT-X-STREAM-INF:BANDWIDTH=400000,RESOLUTION=426x240
250p/playlist.m3u8

#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720
720p/playlist.m3u8

#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
1080p/playlist.m3u8

#EXT-X-STREAM-INF:BANDWIDTH=16000000,RESOLUTION=3840x2160
4k/playlist.m3u8
`;

    fs.writeFileSync(path.join(outputDir, 'master.m3u8'), masterPlaylist);

    // Thumbnail (unchanged)
    const thumbnailFileName = `thumbnail-${randomUUID()}.png`;
    const thumbnailPath = path.join(outputDir, thumbnailFileName);

    await new Promise<void>((resolve, reject) => {
      ffmpeg(inputPath)
        .screenshots({
          timestamps: ['5'],
          filename: thumbnailFileName,
          folder: outputDir,
          size: '1280x720',
        })
        .on('end', resolve)
        .on('error', reject);
    });

    //  Return ONLY master playlist
    return {
      video_url: path.join(outputDir, 'master.m3u8'),
      thumbnail: thumbnailPath,
    };
  }
}




// export class VideoProcessingService {
//   async processVideo(inputPath: string, outputDir: string) {
    
//     if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

//     // Resolutions including extra low resolution
//     const resolutions = [
//       { label: '250p', size: '426x240' },      // new lowest resolution
//       { label: '720p', size: '1280x720' },
//       { label: '1080p', size: '1920x1080' },
//       { label: '4k', size: '3840x2160' },
//     ];

//     const videoFiles: Record<string, string> = {};

//     // Convert each resolution
//     for (const res of resolutions) {
//       const outputFilePath = path.join(outputDir, `${res.label}.mp4`);
//       await new Promise<void>((resolve, reject) => {
//         let command = ffmpeg(inputPath)
//           .videoCodec('libx264')
//           .audioCodec('aac')
//           .size(res.size)
//           .outputOptions(['-preset fast']);

//         // Reduce quality for very low resolution
//         if (res.label === '250p') {
//           command = command.outputOptions(['-crf 28']); // higher CRF = lower quality
//         } else if (res.label === '720p') {
//           command = command.outputOptions(['-crf 23']); // medium quality
//         } else {
//           command = command.outputOptions(['-crf 20']); // high quality for 1080p and 4k
//         }

//         command
//           .output(outputFilePath)
//           .on('end', resolve)
//           .on('error', reject)
//           .run();
//       });

//       videoFiles[res.label] = outputFilePath;
//     }

//     // Generate unique thumbnail
//     const thumbnailFileName = `thumbnail-${randomUUID()}.png`;
//     const thumbnailPath = path.join(outputDir, thumbnailFileName);

//     await new Promise<void>((resolve, reject) => {
//       ffmpeg(inputPath)
//         .screenshots({
//           timestamps: ['5'], // 5th second
//           filename: thumbnailFileName,
//           folder: outputDir,
//           size: '1280x720', // thumbnail size
//         })
//         .on('end', resolve)
//         .on('error', reject);
//     });

//     return {
//       videos: {
//         original: inputPath,
//         ...videoFiles,
//       },
//       thumbnail: thumbnailPath,
//     };
//   }
// }
