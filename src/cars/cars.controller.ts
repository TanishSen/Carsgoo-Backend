import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CarsService } from './cars.service';
import { CreateCarDto, UpdateCarDto, CarFilterDto } from './dto/car.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CSVCarData } from './dto/csv-car.dto';
import { Public, Roles } from '../auth/auth.decorators';

@ApiTags('cars')
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Post()
  @Roles('WORKER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new car' })
  @UseInterceptors(FilesInterceptor('images', 10))
  create(
    @Body() createCarDto: CreateCarDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.carsService.create(createCarDto, files);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all cars with optional filters' })
  findAll(@Query() filters: CarFilterDto) {
    return this.carsService.findAll(filters);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a specific car by ID' })
  findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }

  @Get(':id/availability')
  @Public()
  @ApiOperation({ summary: 'Check car availability for specific dates' })
  checkAvailability(
    @Param('id') id: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.carsService.checkAvailability(
      id,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Patch(':id')
  @Roles('WORKER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a car' })
  @UseInterceptors(FilesInterceptor('images', 10))
  update(
    @Param('id') id: string,
    @Body() updateCarDto: UpdateCarDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.carsService.update(id, updateCarDto, files);
  }

  @Delete(':id')
  @Roles('WORKER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a car' })
  remove(@Param('id') id: string) {
    return this.carsService.remove(id);
  }

  @Post('validate-csv')
  @Roles('WORKER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Validate CSV data before bulk upload' })
  @ApiResponse({
    status: 200,
    description: 'CSV validation result with errors and warnings',
  })
  validateCSV(@Body() csvData: CSVCarData[]) {
    return this.carsService.validateCSVData(csvData);
  }

  @Post('bulk-upload')
  @Roles('WORKER', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bulk upload cars from CSV data' })
  @ApiResponse({
    status: 201,
    description: 'Bulk upload result with success and error counts',
  })
  bulkUpload(@Body() csvData: CSVCarData[]) {
    return this.carsService.bulkUpload(csvData);
  }
}
