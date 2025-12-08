import { PrismaService } from '../prisma/prisma.service';
import { CarsService } from '../cars/cars.service';
import { CreateBookingDto, UpdateBookingDto } from './dto/booking.dto';
import { BookingStatus } from '@prisma/client';
export declare class BookingsService {
    private prisma;
    private carsService;
    constructor(prisma: PrismaService, carsService: CarsService);
    create(createBookingDto: CreateBookingDto): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    }>;
    findAll(filters?: {
        userId?: string;
        status?: BookingStatus;
    }): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: string;
            amount: number;
            method: string;
            transactionId: string | null;
            stripeId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    })[]>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: string;
            amount: number;
            method: string;
            transactionId: string | null;
            stripeId: string | null;
        } | null;
        review: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            carId: string;
            bookingId: string;
            rating: number;
            comment: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    }>;
    update(id: string, updateBookingDto: UpdateBookingDto): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: string;
            amount: number;
            method: string;
            transactionId: string | null;
            stripeId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    }>;
    cancel(id: string): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: string;
            amount: number;
            method: string;
            transactionId: string | null;
            stripeId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    }>;
    getUserBookings(userId: string): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
        car: {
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
        };
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            bookingId: string;
            amount: number;
            method: string;
            transactionId: string | null;
            stripeId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.BookingStatus;
        userId: string;
        carId: string;
        startDate: Date;
        endDate: Date;
        pickupTime: string | null;
        dropoffTime: string | null;
        totalPrice: number;
        packageType: string;
        notes: string | null;
    })[]>;
}
