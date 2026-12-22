import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { type AuthUser, isStaff } from '../auth/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';
import { CarsService } from '../cars/cars.service';
import { CreateBookingDto, UpdateBookingDto } from './dto/booking.dto';
import { BookingStatus } from '@prisma/client';
import { priceTrip, type Tariff } from './pricing';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private carsService: CarsService,
  ) {}

  async create(user: AuthUser, createBookingDto: CreateBookingDto) {
    const { userId, packageType = 'local', ...details } = createBookingDto;
    const startDate = new Date(details.startDate);
    const endDate = new Date(details.endDate);
    if (endDate < startDate) {
      throw new BadRequestException('The booking ends before it starts');
    }

    const car = await this.carsService.findOne(details.carId);
    const tariffs = car.pricing as unknown as Tariff[] | null;

    // UNLIMITED INVENTORY: Cars are always available
    // No need to check availability - multiple bookings allowed

    // Create booking
    const booking = await this.prisma.booking.create({
      data: {
        ...details,
        // Staff can book for a customer. Customers only book for themselves.
        userId: isStaff(user) && userId ? userId : user.id,
        startDate,
        endDate,
        packageType,
        // Priced here, so the amount never depends on what the client sends.
        totalPrice: priceTrip({
          dailyPrice: car.dailyPrice,
          tariff: tariffs?.find(({ citySlug }) => citySlug === car.city.slug),
          startDate,
          endDate,
          packageType,
        }),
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
    const { startDate, endDate, ...changes } = updateBookingDto;

    const booking = await this.prisma.booking.update({
      where: { id },
      data: {
        ...changes,
        startDate: startDate && new Date(startDate),
        endDate: endDate && new Date(endDate),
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
        payment: true,
      },
    });

    // UNLIMITED INVENTORY: Car status always remains AVAILABLE
    // No need to update car status on booking completion/cancellation

    return booking;
  }

  async findOneFor(user: AuthUser, id: string) {
    const booking = await this.findOne(id);
    this.assertCanAccess(user, booking.userId);
    return booking;
  }

  async cancel(user: AuthUser, id: string) {
    const { status } = await this.findOneFor(user, id);
    if (status !== 'PENDING' && status !== 'CONFIRMED') {
      throw new ConflictException('Only upcoming bookings can be cancelled');
    }
    return this.update(id, { status: BookingStatus.CANCELLED });
  }

  async getUserBookings(user: AuthUser, userId: string) {
    this.assertCanAccess(user, userId);
    return this.findAll({ userId });
  }

  private assertCanAccess(user: AuthUser, ownerId: string) {
    if (!isStaff(user) && user.id !== ownerId) {
      throw new ForbiddenException('This booking belongs to another account');
    }
  }
}
