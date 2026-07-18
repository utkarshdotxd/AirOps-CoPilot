import { Stand, FuelTruck, GroundCrew, BusinessRule, Flight } from '../models/schemas.js';

export class AirportStateService {
  /**
   * Builds a single snapshot of the airport resources, flights, and capacity
   * @returns {Promise<object>} Airport State Snapshot
   */
  static async getSnapshot() {
    try {
      const [stands, fuelTrucks, groundCrews, businessRules, flights] = await Promise.all([
        Stand.find({}),
        FuelTruck.find({}),
        GroundCrew.find({}),
        BusinessRule.find({}),
        Flight.find({})
      ]);

      const occupiedStandsCount = stands.filter(s => s.occupied).length;
      const totalStandsCount = stands.length;
      
      const availableCrewsCount = groundCrews.filter(c => c.available).length;
      const totalCrewsCount = groundCrews.length;

      const availableTrucksCount = fuelTrucks.filter(t => t.available).length;
      const totalTrucksCount = fuelTrucks.length;

      // Build airport capacity statistics
      const capacity = {
        totalStands: totalStandsCount,
        occupiedStands: occupiedStandsCount,
        availableStands: totalStandsCount - occupiedStandsCount,
        standOccupancyRate: totalStandsCount > 0 ? Math.round((occupiedStandsCount / totalStandsCount) * 100) : 0,
        
        totalCrews: totalCrewsCount,
        availableCrews: availableCrewsCount,
        crewUtilityRate: totalCrewsCount > 0 ? Math.round(((totalCrewsCount - availableCrewsCount) / totalCrewsCount) * 100) : 0,

        totalFuelTrucks: totalTrucksCount,
        availableFuelTrucks: availableTrucksCount,
        fuelTruckUtilityRate: totalTrucksCount > 0 ? Math.round(((totalTrucksCount - availableTrucksCount) / totalTrucksCount) * 100) : 0
      };

      return {
        currentFlights: flights.map(f => ({
          flightNumber: f.flightNumber,
          eta: f.eta,
          airport: f.airport,
          aircraft: f.aircraft,
          passengers: f.passengers
        })),
        stands: stands.map(s => ({
          name: s.name,
          occupied: s.occupied,
          availableFrom: s.availableFrom
        })),
        groundCrews: groundCrews.map(c => ({
          name: c.name,
          available: c.available
        })),
        fuelTrucks: fuelTrucks.map(t => ({
          name: t.name,
          available: t.available
        })),
        businessRules: businessRules.map(r => ({
          service: r.service,
          priority: r.priority
        })),
        capacity
      };
    } catch (error) {
      console.error('AirportStateService error building snapshot:', error);
      throw error;
    }
  }
}
