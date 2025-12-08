import { ConfigService } from '@nestjs/config';
export declare class CloudinaryService {
    private configService;
    private readonly allowedMimeTypes;
    constructor(configService: ConfigService);
    validateFile(file: Express.Multer.File): void;
    uploadFile(file: Express.Multer.File, folder?: string): Promise<string>;
    uploadMultipleFiles(files: Express.Multer.File[], folder?: string): Promise<string[]>;
    deleteFile(publicId: string): Promise<void>;
    extractPublicId(url: string): string;
}
