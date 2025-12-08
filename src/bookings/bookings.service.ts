import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CarsService } from '../cars/cars.service';
import { CreateBookingDto, UpdateBookingDto } from './dto/booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private carsService: CarsService,
  ) {}

  async create(createBookingDto: CreateBookingDto) {
    const { carId, startDate, endDate, userId } = createBookingDto;

    // Check if car exists
    await this.carsService.findOne(carId);

    // UNLIMITED INVENTORY: Cars are always available
    // No need to check availability - multiple bookings allowed

    // Create booking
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

    // Car status remains AVAILABLE for unlimited inventory
    // Multiple customers can book the same car model

    return booking;
  }

  async findAll(filters?: { userId?: string; status?: BookingStatus }) {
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

  async findOne(id: string) {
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
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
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

    // UNLIMITED INVENTORY: Car status always remains AVAILABLE
    // No need to update car status on booking completion/cancellation

    return booking;
  }

  async cancel(id: string) {
    return this.update(id, { status: BookingStatus.CANCELLED });
  }

  async getUserBookings(userId: string) {
    return this.findAll({ userId });
  }
}
