import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingDto } from './dto/booking.dto';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { BookingStatus } from '@prisma/client';
import { type AuthUser, CurrentUser, Roles } from '../auth/auth.decorators';

@ApiTags('bookings')
@ApiBearerAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  create(
    @CurrentUser() user: AuthUser,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(user, createBookingDto);
  }

  @Get()
  @Roles('WORKER', 'ADMIN')
  @ApiOperation({ summary: 'Get all bookings with optional filters' })
  findAll(
    @Query('userId') userId?: string,
    @Query('status') status?: BookingStatus,
  ) {
    return this.bookingsService.findAll({ userId, status });
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all bookings for a specific user' })
  getUserBookings(
    @CurrentUser() user: AuthUser,
    @Param('userId') userId: string,
  ) {
    return this.bookingsService.getUserBookings(user, userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific booking by ID' })
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.bookingsService.findOneFor(user, id);
  }

  @Patch(':id')
  @Roles('WORKER', 'ADMIN')
  @ApiOperation({ summary: 'Update a booking' })
  update(@Param('id') id: string, @Body() updateBookingDto: UpdateBookingDto) {
    return this.bookingsService.update(id, updateBookingDto);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a booking' })
  cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.bookingsService.cancel(user, id);
  }
}
