import { findTariff, priceTrip, Tariff, Trip } from './pricing';

const tariff: Tariff = {
  citySlug: 'chennai',
  local: { baseFare: 5000 },
  outstation: { perKmRate: 18, minimumKmPerDay: 300, driverBattaPerDay: 600 },
  airport: { fixedPrice: 2500 },
};

const trip = (changes: Partial<Trip> = {}): Trip => ({
  dailyPrice: 4000,
  tariff,
  startDate: new Date('2026-01-10T00:00:00Z'),
  endDate: new Date('2026-01-12T00:00:00Z'),
  packageType: 'local',
  ...changes,
});

describe('priceTrip', () => {
  it.each([
    ['local', 10500],
    ['outstation', 12600],
    ['airport', 2625],
  ] as const)('charges the published %s fare', (packageType, total) => {
    expect(priceTrip(trip({ packageType }))).toBe(total);
  });

  it.each([
    ['local', 8400],
    ['outstation', 12600],
    ['airport', 1260],
  ] as const)(
    'falls back to the daily rate for %s trips',
    (packageType, total) => {
      expect(priceTrip(trip({ packageType, tariff: undefined }))).toBe(total);
    },
  );

  it('charges a same-day trip as one day', () => {
    const { startDate } = trip();
    expect(priceTrip(trip({ endDate: startDate }))).toBe(5250);
  });
});

describe('findTariff', () => {
  const kolkata = { citySlug: 'kolkata', local: { baseFare: 2000 } };

  it('finds the prices of one city', () => {
    expect(findTariff([{ citySlug: 'delhi' }, kolkata], 'kolkata')).toBe(
      kolkata,
    );
  });

  it.each([null, {}, 'free', [null], [{}], []])(
    'treats %j as having no prices',
    (pricing) => {
      expect(findTariff(pricing, 'kolkata')).toBeUndefined();
    },
  );
});
