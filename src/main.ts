import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Hosts such as Render sit behind one proxy. Rate limits need the real client IP.
  app.set('trust proxy', 1);
  configureApp(app);

  const config = new DocumentBuilder()
    .setTitle('Carsgoo API')
    .setDescription('Bookings and fleet management for a car rental service')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  Logger.log(`Listening on port ${port}, docs at /api`, 'Bootstrap');
}

void bootstrap();
