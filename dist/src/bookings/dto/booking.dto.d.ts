import { BookingStatus } from '@prisma/client';
export declare class CreateBookingDto {
    userId: string;
    carId: string;
    startDate: string;
    endDate: string;
    pickupTime?: string;
    dropoffTime?: string;
    totalPrice: number;
    status?: BookingStatus;
    packageType?: string;
    notes?: string;
}
declare const UpdateBookingDto_base: import("@nestjs/common").Type<Partial<CreateBookingDto>>;
export declare class UpdateBookingDto extends UpdateBookingDto_base {
}
export {};
