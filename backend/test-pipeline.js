import { connectDB } from './database/db.js';
import { Request } from './models/schemas.js';
import { ExtractionService } from './services/ExtractionService.js';
import { ValidationService } from './services/ValidationService.js';
import { AirportStateService } from './services/AirportStateService.js';
import { PriorityService } from './services/PriorityService.js';
import { ConflictService } from './services/ConflictService.js';
import { OperationalDecisionEngine } from './services/OperationalDecisionEngine.js';

async function test() {
  await connectDB();
  
  console.log("--- Starting AI Operational Intake Pipeline Verification ---");

  // Get one of the seeded pending requests
  const reqRecord = await Request.findOne({ status: 'PENDING' });
  if (!reqRecord) {
    console.error("No pending request found in database. Run seed first.");
    process.exit(1);
  }

  console.log(`\nUsing Request ID: ${reqRecord._id}`);
  console.log("Original Email text length:", reqRecord.originalEmail.length);
  
  console.log("\n[Step 1/6] Extracting Flight Details via AI Qwen...");
  const flightDetails = await ExtractionService.extractFlightDetails(reqRecord.originalEmail);
  console.log("Extracted Details:", JSON.stringify(flightDetails, null, 2));

  console.log("\n[Step 2/6] Running Zod Validation Schema...");
  const validation = ValidationService.validate(flightDetails);
  console.log("Validation Results:", JSON.stringify(validation, null, 2));

  console.log("\n[Step 3/6] Fetching Live Airport State Snapshot...");
  const airportState = await AirportStateService.getSnapshot();
  console.log("Airport Capacity details:", JSON.stringify(airportState.capacity, null, 2));

  console.log("\n[Step 4/6] Triaging service levels...");
  const triage = await PriorityService.triage();
  console.log("Triage breakdown:", JSON.stringify(triage, null, 2));

  console.log("\n[Step 5/6] Detecting resource conflict conditions...");
  const conflicts = ConflictService.detectConflicts(flightDetails, airportState);
  console.log("Detected Conflicts:", JSON.stringify(conflicts, null, 2));

  console.log("\n[Step 6/6] Generating Decision Verdict and Alternatives via Qwen...");
  const decision = await OperationalDecisionEngine.generateAssessment(
    flightDetails,
    validation,
    airportState,
    triage,
    conflicts
  );
  console.log("Operational Decision:", JSON.stringify(decision, null, 2));

  console.log("\n--- Verification Finished Successfully ---");
  process.exit(0);
}

test().catch(err => {
  console.error("Pipeline test failed:", err);
  process.exit(1);
});
