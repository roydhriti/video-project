import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);
//   await app.listen(process.env.PORT ?? 3000);
// }
// bootstrap();


async function bootstrap() {
    // const app = await NestFactory.create(AppModule);
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.enableCors({
      origin: '*', // Vite default port
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    });
    
    // HANDLE MIME TYPE
    app.use((req, res, next) => {
      if (req.url.endsWith('.m3u8')) {
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      }
      if (req.url.endsWith('.ts')) {
        res.setHeader('Content-Type', 'video/mp2t');
      }
      next();
    });

    // The UPLOADS folder expose as static 
    app.useStaticAssets(join(__dirname, '..', 'uploads'), {
      prefix: '/uploads',
    });

    app.useGlobalPipes(new ValidationPipe());

    const config = new DocumentBuilder()
        .setTitle('Video API')
        .setDescription('video processing feed API')
        .setVersion('1.0')
        .addBearerAuth() // optional (for JWT later)
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);

    const PORT = process.env.PORT || 3000;
    await app.listen(PORT);

    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
}
bootstrap();
