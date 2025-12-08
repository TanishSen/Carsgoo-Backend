import { IsString, IsNumber, IsArray, IsOptional, IsEnum, Min } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { CarStatus } from '@prisma/client';

export class CreateCarDto {
  @ApiProperty()
  @IsString()
  brand: string;

  @ApiProperty()
  @IsString()
  model: string;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  year: number;

  @ApiProperty()
  @IsString()
  category: string;

  @ApiProperty()
  @IsString()
  cityId: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  dailyPrice: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  weeklyPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  monthlyPrice?: number;

  @ApiProperty({ enum: CarStatus, default: CarStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(CarStatus)
  status?: CarStatus;

  @ApiProperty({ type: [String] })
  @IsArray()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return [];
      }
    }
    return Array.isArray(value) ? value : [];
  })
  images: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return [];
      }
    }
    return Array.isArray(value) ? value : [];
  })
  features: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ default: 5 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  seats?: number;

  @ApiProperty({ default: 'Automatic' })
  @IsOptional()
  @IsString()
  transmission?: string;

  @ApiProperty({ default: 'Petrol' })
  @IsOptional()
  @IsString()
  fuelType?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return undefined;
      }
    }
    return value;
  })
  pricing?: any; // JSON field for city-specific pricing
}

export class UpdateCarDto extends PartialType(CreateCarDto) {}

export class CarFilterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  cityId?: string;

  @ApiProperty({ required: false, enum: CarStatus })
  @IsOptional()
  @IsEnum(CarStatus)
  status?: CarStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  minPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  maxPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transmission?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  fuelType?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  category?: string;
}
