import { Injectable, BadRequestException } from '@nestjs/common';
import { extname } from 'path';
import { randomUUID } from 'node:crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private readonly uploadPath = path.join(process.cwd(), 'uploads', 'cars');
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ];

  constructor() {
    // Create uploads directory if it doesn't exist
    this.ensureUploadDir();
  }

  private ensureUploadDir() {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  validateFile(file: Express.Multer.File): void {
    // Check mime type
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type ${file.mimetype} not allowed. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }
  }

  generateFileName(originalName: string): string {
    const ext = extname(originalName);
    return `${randomUUID()}${ext}`;
  }

  saveFile(file: Express.Multer.File): string {
    this.validateFile(file);

    const fileName = this.generateFileName(file.originalname);
    const filePath = path.join(this.uploadPath, fileName);

    // Save file
    fs.writeFileSync(filePath, file.buffer);

    // Return relative path for database storage
    return `uploads/cars/${fileName}`;
  }

  saveFiles(files: Express.Multer.File[]): string[] {
    if (!files || files.length === 0) {
      return [];
    }

    if (files.length > 10) {
      throw new BadRequestException('Maximum 10 images allowed per car');
    }

    const savedPaths: string[] = [];

    for (const file of files) {
      const filePath = this.saveFile(file);
      savedPaths.push(filePath);
    }

    return savedPaths;
  }

  deleteFile(filePath: string): void {
    try {
      const fullPath = path.join(process.cwd(), filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error(`Error deleting file ${filePath}:`, error);
    }
  }

  deleteFiles(filePaths: string[]): void {
    for (const filePath of filePaths) {
      this.deleteFile(filePath);
    }
  }
}
