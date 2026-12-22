import { priceTrip, Trip } from './pricing';

const trip = (changes: Partial<Trip> = {}): Trip => ({
  dailyPrice: 5000,
  startDate: new Date('2026-01-10T00:00:00Z'),
  endDate: new Date('2026-01-12T00:00:00Z'),
  packageType: 'local',
  withDriver: false,
  insurance: false,
  ...changes,
});

describe('priceTrip', () => {
  it.each([
    ['local, two days', trip(), 11800],
    ['outstation', trip({ packageType: 'outstation' }), 17700],
    ['airport, ignoring the dates', trip({ packageType: 'airport' }), 1770],
    ['driver', trip({ withDriver: true }), 12980],
    ['insurance', trip({ insurance: true }), 12272],
  ])('prices %s', (_, input, expected) => {
    expect(priceTrip(input)).toBe(expected);
  });

  it('charges a same-day trip as one day', () => {
    const start = trip().startDate;
    expect(priceTrip(trip({ endDate: start }))).toBe(5900);
  });
});
