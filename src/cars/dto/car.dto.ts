import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  IsEnum,
  Min,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { CarStatus } from '@prisma/client';

/** Multipart forms carry lists and objects as JSON text. */
function parseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return undefined;
  }
}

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

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => parseJson(value) ?? [])
  images?: string[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => parseJson(value) ?? [])
  features?: string[];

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
  @Transform(({ value }) => parseJson(value))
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
