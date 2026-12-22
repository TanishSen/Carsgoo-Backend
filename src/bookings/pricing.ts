const GST = 0.05;
const MS_PER_DAY = 86_400_000;

export const PACKAGE_TYPES = ['local', 'outstation', 'airport'] as const;
export type PackageType = (typeof PACKAGE_TYPES)[number];

/** One city's published prices, as stored in a car's `pricing` column. */
export interface Tariff {
  citySlug: string;
  local?: { baseFare: number };
  outstation?: {
    perKmRate: number;
    minimumKmPerDay: number;
    driverBattaPerDay: number;
  };
  airport?: { fixedPrice: number };
}

/** Finds a city's prices. The column holds any JSON, so anything else in it counts as no prices. */
export function findTariff(
  pricing: unknown,
  citySlug: string,
): Tariff | undefined {
  if (!Array.isArray(pricing)) return undefined;
  return (pricing as (Tariff | null)[]).find(
    (tariff) => tariff?.citySlug === citySlug,
  ) as Tariff | undefined;
}

export interface Trip {
  /** Used for any package the city's tariff doesn't cover. */
  dailyPrice: number;
  tariff?: Tariff;
  startDate: Date;
  endDate: Date;
  packageType: PackageType;
}

/**
 * Total in rupees including GST, rounded to paise. Every fare includes the driver.
 * A same-day trip counts as one day. Extra hours and kilometres are billed after the trip.
 */
export function priceTrip({ dailyPrice, tariff, ...trip }: Trip): number {
  const elapsed = trip.endDate.getTime() - trip.startDate.getTime();
  const days = Math.max(1, Math.floor(elapsed / MS_PER_DAY));
  const { local, outstation, airport } = tariff ?? {};

  const fare = {
    local: (local?.baseFare ?? dailyPrice) * days,
    outstation:
      days *
      (outstation
        ? outstation.perKmRate * outstation.minimumKmPerDay +
          outstation.driverBattaPerDay
        : dailyPrice * 1.5),
    // One way and flat, whatever the dates.
    airport: airport?.fixedPrice ?? dailyPrice * 0.3,
  }[trip.packageType];

  return Math.round(fare * (1 + GST) * 100) / 100;
}
