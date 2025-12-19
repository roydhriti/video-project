import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";



export const VideoUploadInterceptor = FileInterceptor('video', {
  storage: diskStorage({
    destination: './uploads/originals',
    filename: (_, file, callback) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      callback(null, `video-${uniqueSuffix}${extname(file.originalname)}`);
    },
  }),
  fileFilter: (_, file, callback) => {
    if (!file.mimetype.startsWith('video/')) {
      return callback(new Error('Only video files are allowed'), false);
    }
    callback(null, true);
  },
});