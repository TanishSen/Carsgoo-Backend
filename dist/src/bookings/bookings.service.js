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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const cars_service_1 = require("../cars/cars.service");
const client_1 = require("@prisma/client");
let BookingsService = class BookingsService {
    prisma;
    carsService;
    constructor(prisma, carsService) {
        this.prisma = prisma;
        this.carsService = carsService;
    }
    async create(createBookingDto) {
        const { carId, startDate, endDate, userId } = createBookingDto;
        await this.carsService.findOne(carId);
        const booking = await this.prisma.booking.create({
            data: {
                ...createBookingDto,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            },
            include: {
                car: {
                    include: {
                        city: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                    },
                },
            },
        });
        return booking;
    }
    async findAll(filters) {
        return this.prisma.booking.findMany({
            where: filters,
            include: {
                car: {
                    include: {
                        city: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                    },
                },
                payment: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async findOne(id) {
        const booking = await this.prisma.booking.findUnique({
            where: { id },
            include: {
                car: {
                    include: {
                        city: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                    },
                },
                payment: true,
                review: true,
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
        }
        return booking;
    }
    async update(id, updateBookingDto) {
        await this.findOne(id);
        const booking = await this.prisma.booking.update({
            where: { id },
            data: updateBookingDto,
            include: {
                car: {
                    include: {
                        city: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                    },
                },
                payment: true,
            },
        });
        return booking;
    }
    async cancel(id) {
        return this.update(id, { status: client_1.BookingStatus.CANCELLED });
    }
    async getUserBookings(userId) {
        return this.findAll({ userId });
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        cars_service_1.CarsService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map