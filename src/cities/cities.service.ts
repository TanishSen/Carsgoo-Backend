import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CitiesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.city.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const city = await this.prisma.city.findUnique({
      where: { id },
    });
    if (!city) {
      throw new NotFoundException(`City with ID ${id} not found`);
    }
    return city;
  }

  async findByName(name: string) {
    return this.prisma.city.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
    });
  }

  async validateCities(cityNames: string[]): Promise<{
    valid: string[];
    invalid: string[];
  }> {
    const uniqueCities = [...new Set(cityNames)];
    const cities = await this.prisma.city.findMany({
      where: {
        name: {
          in: uniqueCities,
          mode: 'insensitive',
        },
      },
    });

    const validCityNames = cities.map((c) => c.name.toLowerCase());
    const valid = uniqueCities.filter((name) =>
      validCityNames.includes(name.toLowerCase()),
    );
    const invalid = uniqueCities.filter(
      (name) => !validCityNames.includes(name.toLowerCase()),
    );

    return { valid, invalid };
  }
}
