// file.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FileDocument = File & Document;

@Schema({ timestamps: true }) // automatically adds createdAt and updatedAt
export class File {
  @Prop({ required: true, maxlength: 100 })
  title: string;

  @Prop({ required: true, maxlength: 500 })
  description: string;

  @Prop({ type: String, default: null })
  thumbnails_img: string | null;

  @Prop({ required: true })
  video_url: string;

    // @Prop({
    // type: {
    //     original: String,
    //     '250p': String,
    //     '720p': String,
    //     '1080p': String,
    //     '4k': String,
    // },
    // required: true,
    // })
    // video_url: {
    // original: string;
    // '250p': string;
    // '720p': string;
    // '1080p': string;
    // '4k': string;
    // };
}

export const FileSchema = SchemaFactory.createForClass(File);


// @Schema()
// export class File {
//   title: string;
//   description: string;
//   thumbnails_img: string | null;
//   video_url: string;
// }