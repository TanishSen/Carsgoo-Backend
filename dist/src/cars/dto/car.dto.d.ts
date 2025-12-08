import { CarStatus } from '@prisma/client';
export declare class CreateCarDto {
    brand: string;
    model: string;
    year: number;
    category: string;
    cityId: string;
    dailyPrice: number;
    weeklyPrice?: number;
    monthlyPrice?: number;
    status?: CarStatus;
    images: string[];
    features: string[];
    description?: string;
    seats?: number;
    transmission?: string;
    fuelType?: string;
    pricing?: any;
}
declare const UpdateCarDto_base: import("@nestjs/common").Type<Partial<CreateCarDto>>;
export declare class UpdateCarDto extends UpdateCarDto_base {
}
export declare class CarFilterDto {
    cityId?: string;
    status?: CarStatus;
    minPrice?: number;
    maxPrice?: number;
    transmission?: string;
    fuelType?: string;
    category?: string;
}
export {};
