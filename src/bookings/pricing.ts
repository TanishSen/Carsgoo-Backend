const DRIVER_PER_DAY = 500;
const INSURANCE_PER_DAY = 200;
const GST = 0.18;
const MS_PER_DAY = 86_400_000;

export const PACKAGE_TYPES = ['local', 'outstation', 'airport'] as const;
export type PackageType = (typeof PACKAGE_TYPES)[number];

export interface Trip {
  dailyPrice: number;
  startDate: Date;
  endDate: Date;
  packageType: PackageType;
  withDriver: boolean;
  insurance: boolean;
}

/** Total in rupees including GST, rounded to paise. A same-day trip counts as one day. */
export function priceTrip(trip: Trip): number {
  const elapsed = trip.endDate.getTime() - trip.startDate.getTime();
  const days = Math.max(1, Math.floor(elapsed / MS_PER_DAY));

  // Airport transfers are a flat fare, whatever the dates.
  const rental = {
    local: trip.dailyPrice * days,
    outstation: trip.dailyPrice * days * 1.5,
    airport: trip.dailyPrice * 0.3,
  }[trip.packageType];
  const extras =
    (trip.withDriver ? DRIVER_PER_DAY * days : 0) +
    (trip.insurance ? INSURANCE_PER_DAY * days : 0);

  return Math.round((rental + extras) * (1 + GST) * 100) / 100;
}
