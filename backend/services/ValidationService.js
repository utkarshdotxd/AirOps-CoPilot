import { z } from 'zod';

const flightZodSchema = z.object({
  flightNumber: z.string().trim().min(1, "Flight number is required"),
  eta: z.string().trim().min(1, "ETA is required"),
  airport: z.string().trim().length(3, "Airport must be a 3-letter IATA code").toUpperCase(),
  aircraft: z.string().trim().min(1, "Aircraft is required"),
  passengers: z.number().int().min(0, "Passenger count cannot be negative")
});

export class ValidationService {
  /**
   * Validates flight details and generates errors and warnings
   * @param {object} flightDetails 
   * @returns {object} { isValid: boolean, errors: string[], warnings: string[] }
   */
  static validate(flightDetails) {
    const errors = [];
    const warnings = [];

    // 1. Zod schema validation
    const result = flightZodSchema.safeParse(flightDetails);
    if (!result.success) {
      result.error.errors.forEach(err => {
        errors.push(`${err.path.join('.')}: ${err.message}`);
      });
    }

    // 2. Business warning rules
    if (flightDetails.airport && flightDetails.airport.toUpperCase() !== 'DEL') {
      warnings.push(`Flight airport is ${flightDetails.airport.toUpperCase()}. This agent primary operations are for DEL (Indira Gandhi International).`);
    }

    if (flightDetails.passengers === 0) {
      warnings.push("Passenger count is 0. Confirm if this is a ferry or cargo flight.");
    }

    if (flightDetails.passengers > 100) {
      warnings.push(`Large passenger count (${flightDetails.passengers}) for a private charter. Verify gate and boarding speed capacity.`);
    }

    if (!flightDetails.flightNumber || flightDetails.flightNumber === 'TBA' || flightDetails.flightNumber === 'TBA100') {
      warnings.push("Flight number is marked as TBA. A real tail number or flight ID should be verified.");
    }

    if (flightDetails.aircraft && (flightDetails.aircraft.toLowerCase().includes('unknown') || flightDetails.aircraft === 'Unknown Aircraft')) {
      warnings.push("Aircraft type is unidentified. Technical handling requirements might be unverified.");
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}
