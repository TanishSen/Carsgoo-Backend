import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { BookingStatus } from '@prisma/client';
import { PACKAGE_TYPES, type PackageType } from '../pricing';

export class CreateBookingDto {
  @ApiProperty({
    required: false,
    description: 'Staff only: the customer to book for. Ignored for customers.',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty()
  @IsString()
  carId: string;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  endDate: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pickupTime?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  dropoffTime?: string;

  @ApiProperty({ enum: PACKAGE_TYPES, default: 'local' })
  @IsOptional()
  @IsIn(PACKAGE_TYPES)
  packageType?: PackageType;

  @ApiProperty({ default: false, description: 'Adds a driver to the price' })
  @IsOptional()
  @IsBoolean()
  withDriver?: boolean;

  @ApiProperty({ default: false, description: 'Adds insurance to the price' })
  @IsOptional()
  @IsBoolean()
  insurance?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateBookingDto extends PartialType(
  OmitType(CreateBookingDto, ['userId', 'carId', 'withDriver', 'insurance']),
) {
  @ApiProperty({ enum: BookingStatus, required: false })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @ApiProperty({ required: false, description: 'Overrides the quoted price' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalPrice?: number;
}
