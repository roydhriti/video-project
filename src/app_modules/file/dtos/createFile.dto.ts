import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';


export class CreateFileDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @ApiProperty({ example: 'My Video' })
    title: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    @ApiProperty({ example: 'This is a demo video' })
    description: string;

    // @IsString()
    // @IsOptional()
    // @ApiPropertyOptional({ example: 'thumbnail.png' })
    // thumbnails_img: string;

    @ApiProperty({
        type: 'string',
        format: 'binary', // 🔥 enables file upload in Swagger
    })
    video: any;

    
    // @IsString()
    // @IsNotEmpty()
    // video_url: string
}
