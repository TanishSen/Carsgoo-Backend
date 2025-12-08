import { PrismaService } from '../prisma/prisma.service';
export declare class CitiesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        slug: string;
        vehicleCount: number;
        active: boolean;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        slug: string;
        vehicleCount: number;
        active: boolean;
    }>;
    findByName(name: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        slug: string;
        vehicleCount: number;
        active: boolean;
    } | null>;
    validateCities(cityNames: string[]): Promise<{
        valid: string[];
        invalid: string[];
    }>;
}
