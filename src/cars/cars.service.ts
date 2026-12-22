import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto, UpdateCarDto, CarFilterDto } from './dto/car.dto';
import {
  CSVCarData,
  CSVValidationResult,
  BulkUploadResult,
} from './dto/csv-car.dto';
import { CitiesService } from '../cities/cities.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CarsService {
  constructor(
    private prisma: PrismaService,
    private citiesService: CitiesService,
    private uploadService: UploadService,
  ) {}

  async create(createCarDto: CreateCarDto, files?: Express.Multer.File[]) {
    // Upload images if provided
    let imagePaths: string[] = [];
    if (files && files.length > 0) {
      imagePaths = this.uploadService.saveFiles(files);
    }

    return this.prisma.car.create({
      data: {
        ...createCarDto,
        images: imagePaths,
      },
      include: {
        city: true,
      },
    });
  }

  async findAll(filters: CarFilterDto) {
    const {
      cityId,
      status,
      minPrice,
      maxPrice,
      transmission,
      fuelType,
      category,
    } = filters;

    const where: Prisma.CarWhereInput = {};

    if (cityId) where.cityId = cityId;
    if (status) where.status = status;
    if (transmission) where.transmission = transmission;
    if (fuelType) where.fuelType = fuelType;
    if (category) where.category = category;
    if (minPrice || maxPrice) {
      where.dailyPrice = {
        gte: minPrice ? Number(minPrice) : undefined,
        lte: maxPrice ? Number(maxPrice) : undefined,
      };
    }

    return this.prisma.car.findMany({
      where,
      include: {
        city: true,
        _count: {
          select: {
            reviews: true,
            bookings: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const car = await this.prisma.car.findUnique({
      where: { id },
      include: {
        city: true,
        reviews: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
        _count: {
          select: {
            reviews: true,
            bookings: true,
          },
        },
      },
    });

    if (!car) {
      throw new NotFoundException(`Car with ID ${id} not found`);
    }

    return car;
  }

  async update(
    id: string,
    updateCarDto: UpdateCarDto,
    files?: Express.Multer.File[],
  ) {
    const car = await this.findOne(id);

    // Upload new images if provided
    let imagePaths = car.images;
    if (files && files.length > 0) {
      const newImagePaths = this.uploadService.saveFiles(files);
      // If updating, keep existing images and add new ones (or replace based on your logic)
      imagePaths = [...imagePaths, ...newImagePaths];
    }

    return this.prisma.car.update({
      where: { id },
      data: {
        ...updateCarDto,
        images: imagePaths,
      },
      include: {
        city: true,
      },
    });
  }

  async remove(id: string) {
    const car = await this.findOne(id);

    // Delete associated images
    if (car.images && car.images.length > 0) {
      this.uploadService.deleteFiles(car.images);
    }

    return this.prisma.car.delete({
      where: { id },
    });
  }

  async checkAvailability(carId: string, startDate: Date, endDate: Date) {
    const overlappingBookings = await this.prisma.booking.findMany({
      where: {
        carId,
        status: {
          in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'],
        },
        OR: [
          {
            startDate: {
              lte: endDate,
            },
            endDate: {
              gte: startDate,
            },
          },
        ],
      },
    });

    return overlappingBookings.length === 0;
  }

  async validateCSVData(csvData: CSVCarData[]): Promise<CSVValidationResult> {
    const errors: CSVValidationResult['errors'] = [];
    const warnings: CSVValidationResult['warnings'] = [];
    const duplicates: CSVValidationResult['duplicates'] = [];

    // Validate city names
    const cityNames = csvData.map((row) => row.cityName);
    const cityValidation = await this.citiesService.validateCities(cityNames);

    if (cityValidation.invalid.length > 0) {
      csvData.forEach((row, index) => {
        if (
          cityValidation.invalid
            .map((c) => c.toLowerCase())
            .includes(row.cityName.toLowerCase())
        ) {
          errors.push({
            row: index + 2, // +2 because CSV row 1 is header
            field: 'cityName',
            message: `City "${row.cityName}" not found in database`,
            value: row.cityName,
          });
        }
      });
    }

    // Validate pricing structure
    csvData.forEach((row, index) => {
      if (!row.pricing || row.pricing.length === 0) {
        errors.push({
          row: index + 2,
          field: 'pricing',
          message: 'Pricing data is required',
          value: row.pricing,
        });
      } else {
        const pricing = row.pricing[0];

        // Validate local package
        if (
          !pricing.local ||
          !pricing.local.baseFare ||
          pricing.local.baseFare <= 0
        ) {
          errors.push({
            row: index + 2,
            field: 'localBaseFare',
            message: 'Local package base fare must be greater than 0',
            value: pricing.local?.baseFare,
          });
        }

        // Validate outstation package
        if (
          !pricing.outstation ||
          !pricing.outstation.perKmRate ||
          pricing.outstation.perKmRate <= 0
        ) {
          errors.push({
            row: index + 2,
            field: 'outstationPerKmRate',
            message: 'Outstation per km rate must be greater than 0',
            value: pricing.outstation?.perKmRate,
          });
        }

        // Validate airport package
        if (
          !pricing.airport ||
          !pricing.airport.fixedPrice ||
          pricing.airport.fixedPrice <= 0
        ) {
          errors.push({
            row: index + 2,
            field: 'airportFixedPrice',
            message: 'Airport fixed price must be greater than 0',
            value: pricing.airport?.fixedPrice,
          });
        }
      }
    });

    // Check for duplicate cars within CSV (same brand, model, year)
    const carKeys = csvData.map(
      (row) =>
        `${row.brand.toUpperCase()}-${row.model.toUpperCase()}-${row.year}`,
    );
    const seen = new Set<string>();

    carKeys.forEach((key, index) => {
      if (seen.has(key)) {
        const row = csvData[index];
        duplicates.push({
          row: index + 2,
          brand: row.brand,
          model: row.model,
          year: row.year,
        });
      }
      seen.add(key);
    });

    // Check for existing cars in database
    const existingCars = await this.prisma.car.findMany({
      where: {
        OR: csvData.map((row) => ({
          brand: { equals: row.brand, mode: 'insensitive' as const },
          model: { equals: row.model, mode: 'insensitive' as const },
          year: row.year,
        })),
      },
      select: {
        brand: true,
        model: true,
        year: true,
      },
    });

    const existingKeys = existingCars.map(
      (car) =>
        `${car.brand.toUpperCase()}-${car.model.toUpperCase()}-${car.year}`,
    );

    csvData.forEach((row, index) => {
      const key = `${row.brand.toUpperCase()}-${row.model.toUpperCase()}-${row.year}`;
      if (existingKeys.includes(key)) {
        warnings.push({
          row: index + 2,
          message: `Car "${row.brand} ${row.model} ${row.year}" already exists and will be updated`,
        });
      }
    });

    return {
      valid: errors.length === 0,
      data: csvData,
      errors,
      warnings,
      duplicates,
    };
  }

  async bulkUpload(csvData: CSVCarData[]): Promise<BulkUploadResult> {
    const result: BulkUploadResult = {
      success: 0,
      failed: 0,
      updated: 0,
      created: 0,
      errors: [],
    };

    for (let i = 0; i < csvData.length; i++) {
      const row = csvData[i];
      try {
        // Find city by name
        const city = await this.citiesService.findByName(row.cityName);
        if (!city) {
          throw new Error(`City "${row.cityName}" not found`);
        }

        // Parse features if provided
        const features = row.features
          ? row.features.split(',').map((f) => f.trim())
          : [];

        // Check if car exists by brand, model, and year
        const existingCar = await this.prisma.car.findFirst({
          where: {
            brand: { equals: row.brand, mode: 'insensitive' as const },
            model: { equals: row.model, mode: 'insensitive' as const },
            year: row.year,
            cityId: city.id,
          },
        });

        // Extract primary city and fallback daily price from pricing
        const firstPricing =
          row.pricing && row.pricing.length > 0 ? row.pricing[0] : null;
        const fallbackDailyPrice = firstPricing?.local?.baseFare || 5000;

        const carData = {
          brand: row.brand,
          model: row.model,
          year: row.year,
          category: row.category,
          fuelType: row.fuelType,
          transmission: row.transmission,
          seats: row.seats,
          dailyPrice: fallbackDailyPrice, // Fallback for backward compatibility
          cityId: city.id,
          pricing: row.pricing, // Store full pricing structure
          description: row.description,
          features,
        };

        if (existingCar) {
          // Update existing car
          await this.prisma.car.update({
            where: { id: existingCar.id },
            data: carData,
          });
          result.updated++;
        } else {
          // Create new car
          await this.prisma.car.create({
            data: {
              ...carData,
              status: 'AVAILABLE',
              images: [],
            },
          });
          result.created++;
        }

        result.success++;
      } catch (error) {
        result.failed++;
        result.errors.push({
          row: i + 2,
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return result;
  }
}
