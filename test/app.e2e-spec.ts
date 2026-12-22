import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { Role } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

interface Session {
  accessToken: string;
  user: { id: string; email: string; role: Role };
}

const PASSWORD = 'correct horse battery';

describe('Carsgoo API', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let carId: string;
  let cityId: string;
  let alice: Session;
  let bob: Session;
  let worker: Session;

  const http = () => request(app.getHttpServer());
  const as = ({ accessToken }: Session) => ({
    Authorization: `Bearer ${accessToken}`,
  });

  const register = async (name: string): Promise<Session> => {
    const response = await http()
      .post('/auth/register')
      .send({
        email: `${name}@example.com`,
        password: PASSWORD,
        firstName: name,
        lastName: 'Test',
      })
      .expect(201);
    return response.body as Session;
  };

  const login = async (email: string, password = PASSWORD) =>
    http().post('/auth/login').send({ email, password });

  const trip = () => ({
    carId,
    startDate: '2026-01-10T00:00:00.000Z',
    endDate: '2026-01-12T00:00:00.000Z',
  });

  const book = async (session: Session, changes: object = {}) => {
    const response = await http()
      .post('/bookings')
      .set(as(session))
      .send({ ...trip(), ...changes });
    return response as { status: number; body: Record<string, unknown> };
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.user.deleteMany();
    await prisma.city.deleteMany();

    const city = await prisma.city.create({
      data: { name: 'Testville', slug: 'testville' },
    });
    cityId = city.id;
    const car = await prisma.car.create({
      data: {
        brand: 'BMW',
        model: '7 Series',
        year: 2024,
        category: 'Luxury Sedan',
        cityId,
        dailyPrice: 4000,
        pricing: [{ citySlug: 'testville', local: { baseFare: 5000 } }],
      },
    });
    carId = car.id;

    alice = await register('alice');
    bob = await register('bob');
    await register('worker');
    await prisma.user.update({
      where: { email: 'worker@example.com' },
      data: { role: 'WORKER' },
    });
    worker = (await login('worker@example.com')).body as Session;
  });

  afterAll(() => app.close());

  it('answers health checks without a login', () =>
    http().get('/').expect(200, { status: 'ok', docs: '/api' }));

  describe('accounts', () => {
    it('never returns a password', async () => {
      const response = await http().get('/auth/me').set(as(alice)).expect(200);
      expect(response.body).toMatchObject({
        email: 'alice@example.com',
        role: 'CUSTOMER',
      });
      expect(JSON.stringify([response.body, alice])).not.toContain('password');
    });

    it('stores a hash, not the password', async () => {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: alice.user.id },
      });
      expect(user.password).toMatch(/^\$2[aby]\$12\$/);
    });

    it('ignores a role sent at sign-up', async () => {
      const response = await http().post('/auth/register').send({
        email: 'mallory@example.com',
        password: PASSWORD,
        firstName: 'Mallory',
        lastName: 'Test',
        role: 'ADMIN',
      });
      expect((response.body as Session).user.role).toBe('CUSTOMER');
    });

    it('accepts the email in any case', async () => {
      expect((await login(' Alice@Example.com ')).status).toBe(200);
    });

    it('rejects a duplicate email, a short password and a wrong login', async () => {
      const details = { firstName: 'A', lastName: 'B', password: PASSWORD };
      await http()
        .post('/auth/register')
        .send({ ...details, email: 'ALICE@example.com' })
        .expect(409);
      await http()
        .post('/auth/register')
        .send({ ...details, email: 'new@example.com', password: 'short' })
        .expect(400);

      const wrong = await login('alice@example.com', 'wrong password');
      const unknown = await login('nobody@example.com');
      expect(wrong.status).toBe(401);
      expect(unknown.status).toBe(401);
      expect(unknown.body).toEqual(wrong.body);
    });

    it('rejects missing and tampered tokens', async () => {
      await http().get('/auth/me').expect(401);
      await http()
        .get('/auth/me')
        .set('Authorization', `Bearer ${alice.accessToken}x`)
        .expect(401);
    });
  });

  describe('bookings', () => {
    it('sets the owner, price and status on the server', async () => {
      const { status, body } = await book(alice, {
        userId: bob.user.id,
        totalPrice: 1,
        status: 'COMPLETED',
      });
      expect(status).toBe(201);
      expect(body).toMatchObject({
        userId: alice.user.id,
        totalPrice: 10500,
        status: 'PENDING',
      });
    });

    it('rejects bad trips', async () => {
      const reversed = await book(alice, {
        endDate: '2026-01-01T00:00:00.000Z',
      });
      expect(reversed.status).toBe(400);
      expect((await book(alice, { packageType: 'moon' })).status).toBe(400);
      expect((await book(alice, { carId: 'missing' })).status).toBe(404);
    });

    it('hides a booking from other customers', async () => {
      const { body } = await book(alice);
      const url = `/bookings/${String(body.id)}`;
      await http().get(url).expect(401);
      await http().get(url).set(as(bob)).expect(403);
      await http().patch(`${url}/cancel`).set(as(bob)).expect(403);
      await http()
        .get(`/bookings/user/${alice.user.id}`)
        .set(as(bob))
        .expect(403);
      await http().get(url).set(as(alice)).expect(200);
      const cancelled = await http().patch(`${url}/cancel`).set(as(alice));
      expect(cancelled.body).toMatchObject({ status: 'CANCELLED' });
      await http().patch(`${url}/cancel`).set(as(alice)).expect(409);
    });

    it('lets only staff list and update bookings', async () => {
      const { body } = await book(alice);
      const url = `/bookings/${String(body.id)}`;
      await http().get('/bookings').set(as(alice)).expect(403);
      await http()
        .patch(url)
        .set(as(alice))
        .send({ status: 'CONFIRMED' })
        .expect(403);

      const list = await http().get('/bookings').set(as(worker)).expect(200);
      expect((list.body as unknown[]).length).toBeGreaterThan(0);
      const updated = await http()
        .patch(url)
        .set(as(worker))
        .send({ status: 'CONFIRMED', endDate: '2026-01-15' })
        .expect(200);
      expect(updated.body).toMatchObject({
        status: 'CONFIRMED',
        endDate: '2026-01-15T00:00:00.000Z',
      });
    });

    it('lets staff book for a customer', async () => {
      const { body } = await book(worker, { userId: bob.user.id });
      expect(body.userId).toBe(bob.user.id);
    });
  });

  describe('fleet', () => {
    const car = () => ({
      brand: 'Audi',
      model: 'A8 L',
      year: 2024,
      category: 'Luxury Sedan',
      cityId,
      dailyPrice: 6000,
      features: ['Sunroof'],
    });

    it('is public to browse', async () => {
      const cars = await http().get('/cars').expect(200);
      expect(cars.body).toHaveLength(1);
      await http().get('/cities').expect(200);
      const cities = await http()
        .post('/cities/validate')
        .send({ cities: ['testville', 'Atlantis'] })
        .expect(200);
      expect(cities.body).toEqual({
        valid: ['testville'],
        invalid: ['Atlantis'],
      });
    });

    it('is changed only by staff', async () => {
      await http().post('/cars').send(car()).expect(401);
      await http().post('/cars').set(as(alice)).send(car()).expect(403);
      await http().delete(`/cars/${carId}`).set(as(alice)).expect(403);
      await http()
        .post('/cars/bulk-upload')
        .set(as(alice))
        .send([])
        .expect(403);

      const created = await http()
        .post('/cars')
        .set(as(worker))
        .send(car())
        .expect(201);
      const { id } = created.body as { id: string };
      await http()
        .patch(`/cars/${id}`)
        .set(as(worker))
        .send({ dailyPrice: 6500 })
        .expect(200);
      await http().delete(`/cars/${id}`).set(as(worker)).expect(200);
    });
  });
});
