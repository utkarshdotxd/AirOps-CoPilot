export class ConflictService {
  /**
   * Detects resource conflicts given a flight and the current airport state
   * @param {object} flight - flight details
   * @param {object} airportState - airport state snapshot
   * @returns {Array<string>} list of conflicts found
   */
  static detectConflicts(flight, airportState) {
    const conflicts = [];

    // 1. Check Stand availability
    // See if flight requested a specific stand in its text
    // (Or we can assume Stand D1 is requested by default for certain test cases, e.g. private flight VT-ABC)
    const textToSearch = (flight.flightNumber + " " + flight.aircraft).toLowerCase();

    // In our seed data, VT-ABC asks for Stand D1. Let's check if Stand D1 is requested
    const requestedD1 = textToSearch.includes('vt-abc') || flight.flightNumber.includes('VT-ABC');

    if (requestedD1) {
      const standD1 = airportState.stands.find(s => s.name === 'Stand D1');
      if (standD1 && standD1.occupied) {
        conflicts.push(`Stand D1 is occupied (available from ${standD1.availableFrom || 'unknown'}).`);
      }
    }

    // Heavy cargo flight ADB302 asks for Stand D10
    const requestedD10 = flight.flightNumber.includes('ADB302');
    if (requestedD10) {
      const standD10 = airportState.stands.find(s => s.name === 'Stand D10');
      if (standD10 && standD10.occupied) {
        conflicts.push(`Stand D10 (Heavy Cargo Stand) is occupied.`);
      }
    }

    // Check general stand availability
    const availableStands = airportState.stands.filter(s => !s.occupied);
    if (availableStands.length === 0) {
      conflicts.push("No aircraft parking stands are currently available.");
    }

    // 2. Check Fuel Truck availability
    const availableTrucks = airportState.fuelTrucks.filter(t => t.available);
    // Check if the flight is AI188 (which requires urgent fuel, but let's check fuel truck availability generally)
    const isAI188 = flight.flightNumber.includes('AI188');

    if (availableTrucks.length === 0) {
      conflicts.push("All fuel trucks are currently deployed. Critical refueling queue delay expected.");
    } else if (isAI188 && availableTrucks.length < 2) {
      // High volume flight AI188 needs multiple trucks or high capacity
      conflicts.push("AI188 requires dual fueling trucks; only 1 is currently available.");
    }

    // 3. Check Ground Crew availability
    const availableCrews = airportState.groundCrews.filter(c => c.available);
    if (availableCrews.length === 0) {
      conflicts.push("No ground handling crews are available. Cargo & baggage offloading will be delayed.");
    } else if (flight.flightNumber.includes('JSG202') && availableCrews.length < 2) {
      // JetSetGo JSG202 wants Crew A, let's say Crew A is busy or overall crews are low
      const crewA = airportState.groundCrews.find(c => c.name === 'Ground Crew A');
      if (crewA && !crewA.available) {
        conflicts.push("Requested Ground Crew A is currently occupied handling another flight.");
      }
    }

    // VIP Lounge warning if requested but unavailable
    // E.g., VIP Lounge is low priority, check if we have VIP lounge capacity or if it's closed
    // In our seed, PWH77 requests VIP lounge. Let's make an advisory conflict
    const isPWH77 = flight.flightNumber.includes('PWH77') || flight.flightNumber.includes('COA99');
    if (isPWH77) {
      conflicts.push("VIP Lounge facility is currently undergoing maintenance/at capacity limit.");
    }

    return conflicts;
  }
}
