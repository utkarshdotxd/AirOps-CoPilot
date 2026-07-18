import mongoose from 'mongoose';
import { connectDB } from './db.js';
import { Request, Flight, Stand, FuelTruck, GroundCrew, BusinessRule } from '../models/schemas.js';

const mockEmails = [
  // 1. Clean Request - Low Risk
  `Subject: Urgent Charter Intake Request - TAJ101
Date: July 18, 2026
From: ops@tajair.co.in
To: duty-officer@delairport.com

Dear DEL Duty Ops,
Please schedule a VIP charter flight arrival details below:
Flight Number: TAJ101
ETA: 16:00
Airport: DEL
Aircraft: G550
Passengers: 8
We require standard fueling, parking stand, and Ground Crew A if available. VIP lounge access is requested for our passengers.
Thank you,
Taj Air Ops Team`,

  // 2. Stand D1 Conflict (Stand D1 is occupied)
  `Subject: Private Flight Request - VT-ABC
From: scheduling@skyjetindia.com
To: DEL Duty Ops

Hello,
Requesting parking and handling for:
Flight: VT-ABC
ETA: 16:15
Airport: DEL
Aircraft: Bombardier Global 6000
Passengers: 4
Please assign Stand D1 as we have a passenger boarding right next to it. We need fueling and crew.
Best regards,
SkyJet India`,

  // 3. Ground Crew Shortage
  `Subject: Flight Schedule Update - JSG202
From: ops@jetsetgo.in

DEL Duty Ops,
JetSetGo flight JSG202 is inbound. Details:
Flight: JSG202
ETA: 16:45
Airport: DEL
Aircraft: Embraer Phenom 300
Passengers: 6
We require ground crew support on arrival. Note that our passengers are VIPs.
Regards,
JetSetGo Ops`,

  // 4. Fuel Truck Shortage (Needs urgent fuel but all trucks busy)
  `Subject: Urgent Fueling & Parking Request - AI188
From: dispatch@airindia.in

DEL Airport Ops,
Requesting quick turn handling for:
Flight: AI188
ETA: 17:00
Airport: DEL
Aircraft: Boeing 777-300ER
Passengers: 245
Due to a tight schedule, we require immediate refueling on landing. High priority.
Thanks,
Air India Dispatch`,

  // 5. VIP Lounge Unavailable (Low priority service unavailable)
  `Subject: Charter Request - PWH77
From: charter@pawanhans.co.in

DEL Ops,
Charter flight arrival details:
Flight: PWH77
ETA: 15:30
Airport: DEL
Aircraft: Bell 429
Passengers: 3
We need parking, catering, and VIP lounge services.
Pawan Hans Ops`,

  // 6. Invalid Airport Code (E.g. XYZ instead of DEL)
  `Subject: Flight Request - TAJ304
From: ops@tajair.co.in

Hello,
 Taj Air flight incoming:
Flight: TAJ304
ETA: 18:00
Airport: XYZ
Aircraft: G650
Passengers: 14
Please confirm stand availability.
Thanks.`,

  // 7. Missing Fields (No Flight Number)
  `Subject: Incoming Gulfstream Request
From: handling@universalaviation.co.in

Ops,
We have a Gulfstream G650 incoming at 19:30 tonight.
Airport: DEL
Passengers: 12
Requesting stand and catering.
Universal Aviation India`,

  // 8. Too Many Passengers for VIP lounge
  `Subject: Large Group Charter - COA99
From: corporate.charters@clubone.aero

Attention Duty Officer,
Large VIP charter incoming:
Flight: COA99
ETA: 16:10
Airport: DEL
Aircraft: Airbus A319neo
Passengers: 42
All 42 passengers require VIP lounge services and express customs clearance.
Thanks,
Club One Air`,

  // 9. Weather Diversion (Stand available but crew limited)
  `Subject: Weather Diversion Request - 6E412
From: dispatch@goindigo.in

Emergency Ops DEL,
Requesting diversion handling due to bad weather at Jaipur (JAI):
Flight: 6E412
ETA: 23:45
Airport: DEL
Aircraft: Airbus A320neo
Passengers: 180
Require immediate stand assignment and ground crews. No fueling needed.
IndiGo Dispatch`,

  // 10. Empty Email content (Validation Error)
  `Subject: Blank Request
This message contains no relevant flight information. Let us know if you have any questions.`,

  // 11. Custom VIP Flight with catering and security needs
  `Subject: VIP State Visit - IAF01
From: embassy-dispatch@mea.gov.in

Security Ops,
VIP state flight details:
Flight: IAF01
ETA: 16:20
Airport: DEL
Aircraft: Boeing 737-BBJ
Passengers: 15
Require VIP lounge, high security escort, customs, and fueling.
State Protocol`,

  // 12. Standard Business Jet - No conflicts
  `Subject: Flight Booking - VT-JET
From: flight-scheduling@induscharters.in

Dear DEL Ops,
Requesting standard parking for business jet VT-JET.
Flight: VT-JET
ETA: 15:00
Airport: DEL
Aircraft: Challenger 350
Passengers: 5
Standard servicing.
Best,
Indus Charters`,

  // 13. Heavy Aircraft Stand Conflict
  `Subject: Antonov Cargo Arrival - ADB302
From: logistics@antonov-lines.com

Duty Ops DEL,
Logistics request for heavy cargo flight:
Flight: ADB302
ETA: 17:30
Airport: DEL
Aircraft: An-124
Passengers: 12 (Crew)
We require a heavy stand (Stand D10) and ground cargo crews. Fueling is not required.
Regards,
Antonov Logistics`,

  // 14. Multiple missing parameters
  `Subject: Booking
From: anonymous@flights.com

Just letting you know we are coming at 16:00.
Aircraft: Cessna 172.`,

  // 15. Medical Evacuation - High priority
  `Subject: MEDEVAC - Lifeguard 44
From: dispatch@aeromedindia.com

URGENT MEDICAL FLIGHT
Flight: AMB44
ETA: 15:15
Airport: DEL
Aircraft: Beechcraft King Air 200
Passengers: 3 (1 patient, 2 medical crew)
We require immediate medical parking, priority customs, and fuel. Ambulance coordinates at Stand D2.
AeromedIndia Dispatch`,

  // 16. Helicopter Transfer
  `Subject: Helo Shuttle - GVH10
From: dispatch@globalvectra.com

DEL Duty Ops,
Helicopter shuttle:
Flight: GVH10
ETA: 16:00
Airport: DEL
Aircraft: Sikorsky S-76
Passengers: 6
Require helipad parking and ground crew.
Global Vectra Helicorp Dispatch`,

  // 17. High Passenger Count Airbus
  `Subject: Airbus Charter - AI012
From: ops@airindia.in

Duty Officer,
Air India flight AI012 charter:
Flight: AI012
ETA: 17:15
Airport: DEL
Aircraft: Airbus A350-900
Passengers: 320
Please confirm stand and fuel support availability.
Air India Ops`,

  // 18. Maintenance Ferry Flight
  `Subject: Ferry Flight - SG555
From: maintenance@spicejet.com

Ops,
SpiceJet ferry flight for maintenance:
Flight: SG555
ETA: 16:10
Airport: DEL
Aircraft: Boeing 737-800
Passengers: 0 (ferry crew only)
Requires Stand D8 and ground crew. No fueling or VIP lounge requested.
SpiceJet Maintenance`,

  // 19. Repeated flight request (Duplicates)
  `Subject: Charter Request Duplicate - TAJ101
Date: July 18, 2026
From: ops@tajair.co.in
To: duty-officer@delairport.com

Dear DEL Duty Ops,
Please schedule a VIP charter flight arrival details below:
Flight Number: TAJ101
ETA: 16:00
Airport: DEL
Aircraft: G550
Passengers: 8
We require standard fueling, parking stand, and Ground Crew A. VIP lounge access is requested.
Thank you,
Taj Air Ops Team`,

  // 20. Military flight
  `Subject: Military Transport - IAF991
From: dispatch@iaf.gov.in

CLASSIFIED INTAKE
Flight: IAF991
ETA: 16:45
Airport: DEL
Aircraft: C-17 Globemaster III
Passengers: 25
Military cargo/personnel transport. Require stand parking, ground crew, and high security.
IAF Airlift Dispatch`
];

const mockFlights = [
  { flightNumber: "AI101", eta: "15:30", airport: "DEL", aircraft: "Boeing 777-300ER", passengers: 180 },
  { flightNumber: "6E2341", eta: "15:45", airport: "DEL", aircraft: "Airbus A320neo", passengers: 186 },
  { flightNumber: "UAE515", eta: "16:00", airport: "DEL", aircraft: "Airbus A380", passengers: 480 },
  { flightNumber: "VT-JET", eta: "15:00", airport: "DEL", aircraft: "Challenger 350", passengers: 5 }
];

const mockStands = [
  { name: "Stand D1", occupied: true, availableFrom: "16:30" },
  { name: "Stand D2", occupied: true, availableFrom: "15:45" },
  { name: "Stand D3", occupied: false, availableFrom: "" },
  { name: "Stand D4", occupied: false, availableFrom: "" },
  { name: "Stand D5", occupied: false, availableFrom: "" },
  { name: "Stand D6", occupied: true, availableFrom: "17:00" },
  { name: "Stand D7", occupied: false, availableFrom: "" },
  { name: "Stand D8", occupied: false, availableFrom: "" },
  { name: "Stand D9", occupied: false, availableFrom: "" },
  { name: "Stand D10", occupied: false, availableFrom: "" }
];

const mockFuelTrucks = [
  { name: "Fuel Truck 1", available: true },
  { name: "Fuel Truck 2", available: true },
  { name: "Fuel Truck 3", available: false },
  { name: "Fuel Truck 4", available: true },
  { name: "Fuel Truck 5", available: false }
];

const mockGroundCrews = [
  { name: "Ground Crew A", available: true },
  { name: "Ground Crew B", available: true },
  { name: "Ground Crew C", available: false },
  { name: "Ground Crew D", available: true },
  { name: "Ground Crew E", available: false },
  { name: "Ground Crew F", available: true },
  { name: "Ground Crew G", available: true },
  { name: "Ground Crew H", available: false },
  { name: "Ground Crew I", available: true },
  { name: "Ground Crew J", available: true }
];

const mockRules = [
  { service: "Parking Stand", priority: "CRITICAL" },
  { service: "Fueling", priority: "CRITICAL" },
  { service: "Ground Crew", priority: "CRITICAL" },
  { service: "Baggage Handling", priority: "CRITICAL" },
  { service: "Pushback Tug", priority: "CRITICAL" },
  { service: "De-icing", priority: "CRITICAL" },
  { service: "Security Check", priority: "MEDIUM" },
  { service: "Customs & Immigration", priority: "MEDIUM" },
  { service: "Ground Power Unit (GPU)", priority: "MEDIUM" },
  { service: "Passenger Steps", priority: "MEDIUM" },
  { service: "Wheelchair Service", priority: "MEDIUM" },
  { service: "Cargo Loading", priority: "MEDIUM" },
  { service: "VIP Lounge", priority: "LOW" },
  { service: "Catering", priority: "LOW" },
  { service: "Water Service", priority: "LOW" },
  { service: "Waste Disposal", priority: "LOW" },
  { service: "Cabin Cleaning", priority: "LOW" },
  { service: "Crew Transport", priority: "LOW" },
  { service: "Air Conditioning Unit", priority: "LOW" },
  { service: "Medical Assistance", priority: "CRITICAL" }
];

async function seed() {
  await connectDB();

  console.log('Seeding airport operational database...');

  try {
    // Clear collections
    await Request.deleteMany({});
    await Flight.deleteMany({});
    await Stand.deleteMany({});
    await FuelTruck.deleteMany({});
    await GroundCrew.deleteMany({});
    await BusinessRule.deleteMany({});

    console.log('Database cleared.');

    // Insert stands, fuel trucks, ground crews, business rules
    await Stand.insertMany(mockStands);
    console.log('Stands seeded.');

    await FuelTruck.insertMany(mockFuelTrucks);
    console.log('Fuel trucks seeded.');

    await GroundCrew.insertMany(mockGroundCrews);
    console.log('Ground crews seeded.');

    await BusinessRule.insertMany(mockRules);
    console.log('Business rules seeded.');

    // Insert ambient ground traffic flights (not tied to a real intake request)
    await Flight.insertMany(mockFlights.map(f => ({
      requestId: new mongoose.Types.ObjectId(),
      ...f
    })));
    console.log('Ambient ground traffic flights seeded.');

    // Insert mock requests (emails) as PENDING requests
    for (const email of mockEmails) {
      await Request.create({
        originalEmail: email,
        status: 'PENDING',
        assessment: null
      });
    }
    console.log(`${mockEmails.length} mock intake requests seeded.`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
