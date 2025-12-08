export interface CSVCarData {
    brand: string;
    model: string;
    year: number;
    category: string;
    fuelType: string;
    transmission: string;
    seats: number;
    pricing: Array<{
        citySlug: string;
        cityName: string;
        local: {
            baseFare: number;
            baseDuration: number;
            baseDistance: number;
            extraKmRate: number;
            extraHourRate: number;
            driverBatta: number;
        };
        outstation: {
            perKmRate: number;
            minimumKmPerDay: number;
            driverBattaPerDay: number;
        };
        airport: {
            fixedPrice: number;
        };
    }>;
    cityName: string;
    description?: string;
    features?: string;
}
export interface CSVValidationResult {
    valid: boolean;
    data: CSVCarData[];
    errors: Array<{
        row: number;
        field: string;
        message: string;
        value?: any;
    }>;
    warnings: Array<{
        row: number;
        message: string;
    }>;
    duplicates: Array<{
        row: number;
        brand: string;
        model: string;
        year: number;
    }>;
}
export interface BulkUploadResult {
    success: number;
    failed: number;
    updated: number;
    created: number;
    errors: Array<{
        row: number;
        message: string;
    }>;
}
