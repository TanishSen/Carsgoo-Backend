import { CarsService } from './cars.service';
import { CreateCarDto, UpdateCarDto, CarFilterDto } from './dto/car.dto';
import { CSVCarData } from './dto/csv-car.dto';
export declare class CarsController {
    private readonly carsService;
    constructor(carsService: CarsService);
    create(createCarDto: CreateCarDto, files: Express.Multer.File[]): Promise<{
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
    checkAvailability(id: string, startDate: string, endDate: string): Promise<boolean>;
    update(id: string, updateCarDto: UpdateCarDto, files: Express.Multer.File[]): Promise<{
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
    validateCSV(csvData: CSVCarData[]): Promise<import("./dto/csv-car.dto").CSVValidationResult>;
    bulkUpload(csvData: CSVCarData[]): Promise<import("./dto/csv-car.dto").BulkUploadResult>;
}
