import { City, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const cities = [
  { name: 'Bengaluru', slug: 'bengaluru' },
  { name: 'Mumbai', slug: 'mumbai' },
  { name: 'Delhi NCR', slug: 'delhi-ncr' },
  { name: 'Chennai', slug: 'chennai' },
  { name: 'Hyderabad', slug: 'hyderabad' },
  { name: 'Kolkata', slug: 'kolkata' },
  { name: 'Pune', slug: 'pune' },
  { name: 'Ahmedabad', slug: 'ahmedabad' },
];

const carTemplates = [
  {
    brand: 'Mercedes-Benz',
    model: 'S-Class',
    category: 'Luxury Sedan',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    description:
      'Premium luxury sedan with advanced features, ambient lighting, and executive comfort',
    features: [
      'Premium Leather Seats',
      'Advanced Safety',
      'Ambient Lighting',
      'Sunroof',
      'Premium Audio',
    ],
    images: ['uploads/cars/mercedes-s-class.jpg'],
  },
  {
    brand: 'BMW',
    model: '7 Series',
    category: 'Luxury Sedan',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'Executive comfort with gesture control, premium audio, and cutting-edge technology',
    features: [
      'Executive Comfort',
      'Premium Audio',
      'Gesture Control',
      'Adaptive Suspension',
      'Night Vision',
    ],
    images: ['uploads/cars/bmw-7-series.jpg'],
  },
  {
    brand: 'Audi',
    model: 'A8 L',
    category: 'Luxury Sedan',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    description:
      'Sophisticated luxury sedan with matrix LED headlights and premium comfort',
    features: [
      'Matrix LED',
      'Premium Comfort',
      'Virtual Cockpit',
      'Massage Seats',
      'Bang & Olufsen Audio',
    ],
    images: ['uploads/cars/audi-a8.jpg'],
  },
  {
    brand: 'Jaguar',
    model: 'XJ',
    category: 'Luxury Sedan',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'British elegance meets modern luxury with sophisticated design and performance',
    features: [
      'British Luxury',
      'Premium Interior',
      'Advanced Tech',
      'Meridian Audio',
      'Panoramic Roof',
    ],
    images: ['uploads/cars/jaguar-xj.jpg'],
  },
  {
    brand: 'Range Rover',
    model: 'Vogue',
    category: 'Luxury SUV',
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'Iconic luxury SUV with terrain response system and commanding presence',
    features: [
      'Terrain Response',
      'Premium Cabin',
      'Air Suspension',
      'Panoramic Roof',
      'Premium Audio',
    ],
    images: ['uploads/cars/range-rover-vogue.jpg'],
  },
  {
    brand: 'Porsche',
    model: 'Cayenne',
    category: 'Luxury SUV',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    description:
      'Sports car performance in an SUV package with dynamic handling',
    features: [
      'Sport Performance',
      'Premium Interior',
      'Dynamic Handling',
      'Adaptive Air Suspension',
      'Bose Audio',
    ],
    images: ['uploads/cars/porsche-cayenne.jpg'],
  },
  {
    brand: 'Mercedes-Benz',
    model: 'GLS',
    category: 'Luxury SUV',
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'The S-Class of SUVs with luxurious comfort for seven passengers',
    features: [
      '7-Seater Luxury',
      'AIRMATIC Suspension',
      'Premium Comfort',
      'Burmester Audio',
      'Panoramic Sunroof',
    ],
    images: ['uploads/cars/mercedes-gls.jpg'],
  },
  {
    brand: 'BMW',
    model: 'X7',
    category: 'Luxury SUV',
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'Flagship luxury SUV with spacious cabin and cutting-edge technology',
    features: [
      'Spacious Cabin',
      'Luxury Seating',
      'Advanced Tech',
      'Harman Kardon Audio',
      'Sky Lounge Roof',
    ],
    images: ['uploads/cars/bmw-x7.jpg'],
  },
  {
    brand: 'Audi',
    model: 'Q7',
    category: 'Luxury SUV',
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'Premium SUV with Quattro all-wheel drive and sophisticated design',
    features: [
      'Quattro AWD',
      '7-Seater Comfort',
      'Virtual Cockpit',
      'Adaptive Cruise',
      'Matrix LED',
    ],
    images: ['uploads/cars/audi-q7.jpg'],
  },
  {
    brand: 'Volvo',
    model: 'XC90',
    category: 'Luxury SUV',
    seats: 7,
    transmission: 'Automatic',
    fuelType: 'Diesel',
    description:
      'Scandinavian luxury with world-class safety and refined comfort',
    features: [
      'World-Class Safety',
      'Scandinavian Design',
      'Premium Comfort',
      'Bowers & Wilkins Audio',
      'Air Suspension',
    ],
    images: ['uploads/cars/volvo-xc90.jpg'],
  },
  {
    brand: 'Lexus',
    model: 'ES 300h',
    category: 'Executive Sedan',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    description:
      'Hybrid luxury sedan with exceptional refinement and reliability',
    features: [
      'Hybrid Technology',
      'Premium Refinement',
      'Mark Levinson Audio',
      'Safety Sense',
      'Comfort Plus',
    ],
    images: ['uploads/cars/lexus-es.jpg'],
  },
  {
    brand: 'Tesla',
    model: 'Model S',
    category: 'Electric Luxury',
    seats: 5,
    transmission: 'Automatic',
    fuelType: 'Electric',
    description:
      'Electric luxury sedan with autopilot and ludicrous acceleration',
    features: [
      'Electric Power',
      'Autopilot',
      'Premium Interior',
      'Glass Roof',
      'Premium Audio',
    ],
    images: ['uploads/cars/tesla-model-s.jpg'],
  },
];

const generatePricing = (citySlug: string) => {
  // Base prices vary by city
  const cityMultipliers: { [key: string]: number } = {
    mumbai: 1.2,
    'delhi-ncr': 1.15,
    bengaluru: 1.1,
    hyderabad: 1.0,
    chennai: 1.0,
    pune: 1.05,
    kolkata: 0.95,
    ahmedabad: 0.95,
  };

  const multiplier = cityMultipliers[citySlug] || 1.0;

  return [
    {
      citySlug,
      local: {
        baseFare: Math.round(5000 * multiplier),
        baseDuration: 8,
        baseDistance: 80,
        extraKmRate: Math.round(15 * multiplier),
        extraHourRate: Math.round(200 * multiplier),
        driverBatta: Math.round(500 * multiplier),
      },
      outstation: {
        perKmRate: Math.round(18 * multiplier),
        minimumKmPerDay: 300,
        driverBattaPerDay: Math.round(600 * multiplier),
      },
      airport: {
        fixedPrice: Math.round(2500 * multiplier),
      },
    },
  ];
};

// Deletes everything first, so it must be asked for by name in production.
const inProduction = process.env.NODE_ENV === 'production';
const demoPassword =
  process.env.SEED_PASSWORD ?? (inProduction ? undefined : 'demo123');

async function main() {
  if (inProduction && process.env.SEED_RESET !== 'yes') {
    throw new Error(
      'This erases the database. Set SEED_RESET=yes to go ahead.',
    );
  }
  if (!demoPassword)
    throw new Error('Set SEED_PASSWORD for the demo accounts.');

  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('🗑️  Cleaning existing data...');
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.car.deleteMany();
  await prisma.city.deleteMany();
  await prisma.user.deleteMany();

  // Create demo users
  console.log('👤 Creating demo users...');
  const password = await bcrypt.hash(demoPassword, 12);
  await prisma.user.create({
    data: {
      id: 'customer-demo-user-id-001',
      email: 'customer@carsgoo.com',
      password,
      role: 'CUSTOMER',
      firstName: 'Demo',
      lastName: 'Customer',
      phone: '+91 98765 43210',
      verified: true,
    },
  });
  console.log('   ✓ Created customer demo user');

  await prisma.user.create({
    data: {
      id: 'worker-demo-user-id-001',
      email: 'worker@carsgoo.com',
      password,
      role: 'WORKER',
      firstName: 'Demo',
      lastName: 'Worker',
      phone: '+91 98765 43211',
      verified: true,
    },
  });
  console.log('   ✓ Created worker demo user');

  await prisma.user.create({
    data: {
      id: 'admin-demo-user-id-001',
      email: 'admin@carsgoo.com',
      password,
      role: 'ADMIN',
      firstName: 'Demo',
      lastName: 'Admin',
      phone: '+91 98765 43212',
      verified: true,
    },
  });
  console.log('   ✓ Created admin demo user');

  // Create cities
  console.log('🏙️  Creating cities...');
  const createdCities: City[] = [];
  for (const cityData of cities) {
    const city = await prisma.city.create({
      data: {
        name: cityData.name,
        slug: cityData.slug,
        active: true,
        vehicleCount: 0,
      },
    });
    createdCities.push(city);
    console.log(`   ✓ Created city: ${city.name}`);
  }

  // Create cars for each city
  console.log('🚗 Creating cars...');
  let totalCars = 0;

  for (const city of createdCities) {
    console.log(`\n   Creating cars for ${city.name}:`);

    // Select 3-4 random cars for each city
    const numCars = Math.floor(Math.random() * 2) + 3; // 3 or 4 cars
    const shuffled = [...carTemplates].sort(() => 0.5 - Math.random());
    const selectedCars = shuffled.slice(0, numCars);

    for (const carTemplate of selectedCars) {
      const pricing = generatePricing(city.slug);
      const dailyPrice = pricing[0].local.baseFare;

      const car = await prisma.car.create({
        data: {
          brand: carTemplate.brand,
          model: carTemplate.model,
          year: 2023 + Math.floor(Math.random() * 2), // 2023 or 2024
          category: carTemplate.category,
          cityId: city.id,
          dailyPrice: dailyPrice,
          status: 'AVAILABLE',
          images: carTemplate.images,
          features: carTemplate.features,
          description: carTemplate.description,
          seats: carTemplate.seats,
          transmission: carTemplate.transmission,
          fuelType: carTemplate.fuelType,
          pricing: pricing,
        },
      });

      totalCars++;
      console.log(`      ✓ ${car.brand} ${car.model} - ₹${dailyPrice}/8hrs`);
    }

    // Update city vehicle count
    await prisma.city.update({
      where: { id: city.id },
      data: { vehicleCount: numCars },
    });
  }

  console.log(`\n✅ Seed completed successfully!`);
  console.log(`   📊 Total cities: ${createdCities.length}`);
  console.log(`   📊 Total cars: ${totalCars}`);
  console.log(
    `   📊 Average cars per city: ${(totalCars / createdCities.length).toFixed(1)}`,
  );
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
