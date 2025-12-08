export declare class UploadService {
    private readonly uploadPath;
    private readonly allowedMimeTypes;
    constructor();
    private ensureUploadDir;
    validateFile(file: Express.Multer.File): void;
    generateFileName(originalName: string): string;
    saveFile(file: Express.Multer.File): Promise<string>;
    saveFiles(files: Express.Multer.File[]): Promise<string[]>;
    deleteFile(filePath: string): void;
    deleteFiles(filePaths: string[]): void;
}
