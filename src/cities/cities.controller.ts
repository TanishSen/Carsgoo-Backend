import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseArrayPipe,
  Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators';
import { CitiesService } from './cities.service';

@ApiTags('cities')
@Public()
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all cities' })
  @ApiResponse({ status: 200, description: 'Return all cities' })
  findAll() {
    return this.citiesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a city by ID' })
  @ApiResponse({ status: 200, description: 'Return the city' })
  @ApiResponse({ status: 404, description: 'City not found' })
  findOne(@Param('id') id: string) {
    return this.citiesService.findOne(id);
  }

  @Post('validate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Check which city names Carsgoo serves' })
  validate(
    @Body('cities', new ParseArrayPipe({ items: String })) cities: string[],
  ) {
    return this.citiesService.validateCities(cities);
  }
}
