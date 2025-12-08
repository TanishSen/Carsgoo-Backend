import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto, UpdateCarDto, CarFilterDto } from './dto/car.dto';
import { CSVCarData, CSVValidationResult, BulkUploadResult } from './dto/csv-car.dto';
import { CitiesService } from '../cities/cities.service';
import { UploadService } from '../upload/upload.service';
export declare class CarsService {
    private prisma;
    private citiesService;
    private uploadService;
    constructor(prisma: PrismaService, citiesService: CitiesService, uploadService: UploadService);
    create(createCarDto: CreateCarDto, files?: Express.Multer.File[]): Promise<{
        city: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            vehicleCount: number;
            active: boolean;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brand: string;
        model: string;
        year: number;
        category: string;
        dailyPrice: number;
        weeklyPrice: number | null;
        monthlyPrice: number | null;
        status: import(".prisma/client").$Enums.CarStatus;
        images: string[];
        features: string[];
        description: string | null;
        seats: number;
        transmission: string;
        fuelType: string;
        pricing: import("@prisma/client/runtime/library").JsonValue | null;
        cityId: string;
    }>;
    findAll(filters: CarFilterDto): Promise<({
        city: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            vehicleCount: number;
            active: boolean;
        };
        _count: {
            bookings: number;
            reviews: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brand: string;
        model: string;
        year: number;
        category: string;
        dailyPrice: number;
        weeklyPrice: number | null;
        monthlyPrice: number | null;
        status: import(".prisma/client").$Enums.CarStatus;
        images: string[];
        features: string[];
        description: string | null;
        seats: number;
        transmission: string;
        fuelType: string;
        pricing: import("@prisma/client/runtime/library").JsonValue | null;
        cityId: string;
    })[]>;
    findOne(id: string): Promise<{
        reviews: ({
            user: {
                firstName: string | null;
                lastName: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            carId: string;
            bookingId: string;
            rating: number;
            comment: string | null;
        })[];
        city: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            vehicleCount: number;
            active: boolean;
        };
        _count: {
            bookings: number;
            reviews: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brand: string;
        model: string;
        year: number;
        category: string;
        dailyPrice: number;
        weeklyPrice: number | null;
        monthlyPrice: number | null;
        status: import(".prisma/client").$Enums.CarStatus;
        images: string[];
        features: string[];
        description: string | null;
        seats: number;
        transmission: string;
        fuelType: string;
        pricing: import("@prisma/client/runtime/library").JsonValue | null;
        cityId: string;
    }>;
    update(id: string, updateCarDto: UpdateCarDto, files?: Express.Multer.File[]): Promise<{
        city: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            slug: string;
            vehicleCount: number;
            active: boolean;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brand: string;
        model: string;
        year: number;
        category: string;
        dailyPrice: number;
        weeklyPrice: number | null;
        monthlyPrice: number | null;
        status: import(".prisma/client").$Enums.CarStatus;
        images: string[];
        features: string[];
        description: string | null;
        seats: number;
        transmission: string;
        fuelType: string;
        pricing: import("@prisma/client/runtime/library").JsonValue | null;
        cityId: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        brand: string;
        model: string;
        year: number;
        category: string;
        dailyPrice: number;
        weeklyPrice: number | null;
        monthlyPrice: number | null;
        status: import(".prisma/client").$Enums.CarStatus;
        images: string[];
        features: string[];
        description: string | null;
        seats: number;
        transmission: string;
        fuelType: string;
        pricing: import("@prisma/client/runtime/library").JsonValue | null;
        cityId: string;
    }>;
    checkAvailability(carId: string, startDate: Date, endDate: Date): Promise<boolean>;
    validateCSVData(csvData: CSVCarData[]): Promise<CSVValidationResult>;
    bulkUpload(csvData: CSVCarData[]): Promise<BulkUploadResult>;
}
