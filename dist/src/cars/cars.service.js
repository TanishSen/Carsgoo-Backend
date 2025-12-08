"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const cities_service_1 = require("../cities/cities.service");
const upload_service_1 = require("../upload/upload.service");
let CarsService = class CarsService {
    prisma;
    citiesService;
    uploadService;
    constructor(prisma, citiesService, uploadService) {
        this.prisma = prisma;
        this.citiesService = citiesService;
        this.uploadService = uploadService;
    }
    async create(createCarDto, files) {
        let imagePaths = [];
        if (files && files.length > 0) {
            imagePaths = await this.uploadService.saveFiles(files);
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
    async findAll(filters) {
        const { cityId, status, minPrice, maxPrice, transmission, fuelType, category } = filters;
        const where = {};
        if (cityId)
            where.cityId = cityId;
        if (status)
            where.status = status;
        if (transmission)
            where.transmission = transmission;
        if (fuelType)
            where.fuelType = fuelType;
        if (category)
            where.category = category;
        if (minPrice || maxPrice) {
            where.dailyPrice = {};
            if (minPrice)
                where.dailyPrice.gte = Number(minPrice);
            if (maxPrice)
                where.dailyPrice.lte = Number(maxPrice);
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Car with ID ${id} not found`);
        }
        return car;
    }
    async update(id, updateCarDto, files) {
        const car = await this.findOne(id);
        let imagePaths = car.images;
        if (files && files.length > 0) {
            const newImagePaths = await this.uploadService.saveFiles(files);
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
    async remove(id) {
        const car = await this.findOne(id);
        if (car.images && car.images.length > 0) {
            this.uploadService.deleteFiles(car.images);
        }
        return this.prisma.car.delete({
            where: { id },
        });
    }
    async checkAvailability(carId, startDate, endDate) {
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
    async validateCSVData(csvData) {
        const errors = [];
        const warnings = [];
        const duplicates = [];
        const cityNames = csvData.map((row) => row.cityName);
        const cityValidation = await this.citiesService.validateCities(cityNames);
        if (cityValidation.invalid.length > 0) {
            csvData.forEach((row, index) => {
                if (cityValidation.invalid
                    .map((c) => c.toLowerCase())
                    .includes(row.cityName.toLowerCase())) {
                    errors.push({
                        row: index + 2,
                        field: 'cityName',
                        message: `City "${row.cityName}" not found in database`,
                        value: row.cityName,
                    });
                }
            });
        }
        csvData.forEach((row, index) => {
            if (!row.pricing || row.pricing.length === 0) {
                errors.push({
                    row: index + 2,
                    field: 'pricing',
                    message: 'Pricing data is required',
                    value: row.pricing,
                });
            }
            else {
                const pricing = row.pricing[0];
                if (!pricing.local || !pricing.local.baseFare || pricing.local.baseFare <= 0) {
                    errors.push({
                        row: index + 2,
                        field: 'localBaseFare',
                        message: 'Local package base fare must be greater than 0',
                        value: pricing.local?.baseFare,
                    });
                }
                if (!pricing.outstation || !pricing.outstation.perKmRate || pricing.outstation.perKmRate <= 0) {
                    errors.push({
                        row: index + 2,
                        field: 'outstationPerKmRate',
                        message: 'Outstation per km rate must be greater than 0',
                        value: pricing.outstation?.perKmRate,
                    });
                }
                if (!pricing.airport || !pricing.airport.fixedPrice || pricing.airport.fixedPrice <= 0) {
                    errors.push({
                        row: index + 2,
                        field: 'airportFixedPrice',
                        message: 'Airport fixed price must be greater than 0',
                        value: pricing.airport?.fixedPrice,
                    });
                }
            }
        });
        const carKeys = csvData.map((row) => `${row.brand.toUpperCase()}-${row.model.toUpperCase()}-${row.year}`);
        const seen = new Set();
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
        const existingCars = await this.prisma.car.findMany({
            where: {
                OR: csvData.map((row) => ({
                    brand: { equals: row.brand, mode: 'insensitive' },
                    model: { equals: row.model, mode: 'insensitive' },
                    year: row.year,
                })),
            },
            select: {
                brand: true,
                model: true,
                year: true,
            },
        });
        const existingKeys = existingCars.map((car) => `${car.brand.toUpperCase()}-${car.model.toUpperCase()}-${car.year}`);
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
    async bulkUpload(csvData) {
        const result = {
            success: 0,
            failed: 0,
            updated: 0,
            created: 0,
            errors: [],
        };
        for (let i = 0; i < csvData.length; i++) {
            const row = csvData[i];
            try {
                const city = await this.citiesService.findByName(row.cityName);
                if (!city) {
                    throw new Error(`City "${row.cityName}" not found`);
                }
                const features = row.features
                    ? row.features.split(',').map((f) => f.trim())
                    : [];
                const existingCar = await this.prisma.car.findFirst({
                    where: {
                        brand: { equals: row.brand, mode: 'insensitive' },
                        model: { equals: row.model, mode: 'insensitive' },
                        year: row.year,
                    },
                });
                const firstPricing = row.pricing && row.pricing.length > 0 ? row.pricing[0] : null;
                const fallbackDailyPrice = firstPricing?.local?.baseFare || 5000;
                const carData = {
                    brand: row.brand,
                    model: row.model,
                    year: row.year,
                    category: row.category,
                    fuelType: row.fuelType,
                    transmission: row.transmission,
                    seats: row.seats,
                    dailyPrice: fallbackDailyPrice,
                    cityId: city.id,
                    pricing: row.pricing,
                    description: row.description,
                    features,
                };
                if (existingCar) {
                    await this.prisma.car.update({
                        where: { id: existingCar.id },
                        data: carData,
                    });
                    result.updated++;
                }
                else {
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
            }
            catch (error) {
                result.failed++;
                result.errors.push({
                    row: i + 2,
                    message: error.message || 'Unknown error occurred',
                });
            }
        }
        return result;
    }
};
exports.CarsService = CarsService;
exports.CarsService = CarsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        cities_service_1.CitiesService,
        upload_service_1.UploadService])
], CarsService);
//# sourceMappingURL=cars.service.js.map