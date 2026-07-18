import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pdf from 'pdf-parse';
import { connectDB } from './database/db.js';
import { Request, Flight, Stand, FuelTruck, GroundCrew, AuditLog } from './models/schemas.js';

// Services
import { ExtractionService } from './services/ExtractionService.js';
import { ValidationService } from './services/ValidationService.js';
import { AirportStateService } from './services/AirportStateService.js';
import { PriorityService } from './services/PriorityService.js';
import { ConflictService } from './services/ConflictService.js';
import { OperationalDecisionEngine } from './services/OperationalDecisionEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3:14b';

// Middlewares
app.use(cors());
app.use(express.json());

// Multer configuration for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Connect to MongoDB
connectDB();

/**
 * Helper to extract text from various file buffers
 */
async function extractTextFromBuffer(buffer, mimetype, originalname) {
  if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
    const data = await pdf(buffer);
    return data.text;
  }
  // Treat as plain text / EML
  return buffer.toString('utf-8');
}

/**
 * 0. Health Check
 * GET /api/health
 * Exposes live backend/model/region info so the frontend never shows stale hardcoded labels.
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    model: OLLAMA_MODEL,
    airport: 'DEL',
    airportName: 'Indira Gandhi International Airport',
    region: 'New Delhi, India',
    timezone: 'Asia/Kolkata'
  });
});

/**
 * 1. Upload Request
 * POST /api/upload
 * Multi-part form upload OR raw json text block
 */
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    let emailText = '';

    if (req.file) {
      emailText = await extractTextFromBuffer(req.file.buffer, req.file.mimetype, req.file.originalname);
    } else if (req.body.text) {
      emailText = req.body.text;
    } else {
      return res.status(400).json({ error: 'No request content provided. Upload a file or send text.' });
    }

    if (!emailText.trim()) {
      return res.status(400).json({ error: 'Request content is empty.' });
    }

    // Save Request to MongoDB
    const requestRecord = await Request.create({
      originalEmail: emailText,
      status: 'PENDING',
      assessment: null
    });

    // Log action
    await AuditLog.create({
      requestId: requestRecord._id,
      action: 'UPLOADED'
    });

    res.json({
      requestId: requestRecord._id,
      status: requestRecord.status,
      message: 'Request uploaded successfully.'
    });
  } catch (error) {
    console.error('Upload endpoint error:', error);
    res.status(500).json({ error: 'Failed to process upload request.' });
  }
});

/**
 * 2. Analyze Request
 * POST /api/analyze/:id
 */
app.post('/api/analyze/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const requestRecord = await Request.findById(id);
    if (!requestRecord) {
      return res.status(404).json({ error: 'Intake request not found.' });
    }

    // Update status to PROCESSING
    requestRecord.status = 'PROCESSING';
    await requestRecord.save();

    // 1. Extract Flight Details using AI (ExtractionService)
    const flightDetails = await ExtractionService.extractFlightDetails(requestRecord.originalEmail);

    // 2. Validate Details (ValidationService)
    const validation = ValidationService.validate(flightDetails);

    // 3. Build snapshot (AirportStateService)
    const airportState = await AirportStateService.getSnapshot();

    // 4. Detect conflicts (ConflictService)
    const conflicts = ConflictService.detectConflicts(flightDetails, airportState);

    // 5. Categorize priorities (PriorityService)
    const triage = await PriorityService.triage();

    // 6. Generate Recommendation assessment (OperationalDecisionEngine)
    const decision = await OperationalDecisionEngine.generateAssessment(
      flightDetails,
      validation,
      airportState,
      triage,
      conflicts
    );

    // Save/Update Flight record
    let flightRecord = await Flight.findOne({ requestId: requestRecord._id });
    if (flightRecord) {
      flightRecord.flightNumber = flightDetails.flightNumber;
      flightRecord.eta = flightDetails.eta;
      flightRecord.airport = flightDetails.airport;
      flightRecord.aircraft = flightDetails.aircraft;
      flightRecord.passengers = flightDetails.passengers;
      await flightRecord.save();
    } else {
      flightRecord = await Flight.create({
        requestId: requestRecord._id,
        ...flightDetails
      });
    }

    // Build complete unified Assessment Object
    const assessmentObject = {
      requestId: requestRecord._id,
      status: 'ASSESSED',
      flight: {
        flightNumber: flightRecord.flightNumber,
        eta: flightRecord.eta,
        airport: flightRecord.airport,
        aircraft: flightRecord.aircraft,
        passengers: flightRecord.passengers
      },
      validation,
      airportState,
      conflicts,
      triage,
      decision
    };

    // Save assessment to request
    requestRecord.status = 'ASSESSED';
    requestRecord.assessment = assessmentObject;
    await requestRecord.save();

    // Log action
    await AuditLog.create({
      requestId: requestRecord._id,
      action: 'ANALYZED'
    });

    res.json(assessmentObject);
  } catch (error) {
    console.error(`Analysis endpoint error for request ${id}:`, error);
    // Revert status to PENDING on error
    await Request.findByIdAndUpdate(id, { status: 'PENDING' });
    res.status(500).json({ error: 'Intake analysis failed.' });
  }
});

/**
 * 3. Get Assessment Details
 * GET /api/request/:id
 */
app.get('/api/request/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const requestRecord = await Request.findById(id);
    if (!requestRecord) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    res.json({
      requestId: requestRecord._id,
      status: requestRecord.status,
      originalEmail: requestRecord.originalEmail,
      assessment: requestRecord.assessment,
      createdAt: requestRecord.createdAt
    });
  } catch (error) {
    console.error('Fetch request error:', error);
    res.status(500).json({ error: 'Failed to fetch request assessment.' });
  }
});

/**
 * 4. Get All Requests (Helper endpoint for UI testing/lists)
 * GET /api/requests
 */
app.get('/api/requests', async (req, res) => {
  try {
    const requests = await Request.find({}).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Fetch all requests error:', error);
    res.status(500).json({ error: 'Failed to fetch requests.' });
  }
});

/**
 * 5. Approve Operational Plan
 * POST /api/request/:id/approve
 */
app.post('/api/request/:id/approve', async (req, res) => {
  const { id } = req.params;

  try {
    const requestRecord = await Request.findById(id);
    if (!requestRecord || !requestRecord.assessment) {
      return res.status(404).json({ error: 'Request or assessment not found.' });
    }

    // Set Request status to APPROVED
    requestRecord.status = 'APPROVED';
    requestRecord.assessment.status = 'APPROVED';
    // mark modified for nested mixed schema
    requestRecord.markModified('assessment');
    await requestRecord.save();

    // 1. Update DB resources to occupy them based on assigned alternatives
    const altPlan = requestRecord.assessment.decision.alternativePlan;
    if (altPlan) {
      if (altPlan.assignedStand) {
        await Stand.findOneAndUpdate(
          { name: altPlan.assignedStand },
          { occupied: true, availableFrom: '18:00' } // mock release time
        );
      }
      if (altPlan.assignedFuelTruck) {
        await FuelTruck.findOneAndUpdate(
          { name: altPlan.assignedFuelTruck },
          { available: false }
        );
      }
      if (altPlan.assignedGroundCrew) {
        await GroundCrew.findOneAndUpdate(
          { name: altPlan.assignedGroundCrew },
          { available: false }
        );
      }
    }

    // 2. Audit Log
    await AuditLog.create({
      requestId: requestRecord._id,
      action: 'APPROVED'
    });

    // 3. Return mock systems update status
    res.json({
      success: true,
      message: 'Intake approved and systems updated.',
      mockSystems: {
        amadeusAODB: 'UPDATED',
        resourceManagementSystem: 'STAND_AND_CREWS_ALLOCATED',
        fids: 'FLIGHT_ADDED_TO_DISPLAYS',
        billingSystem: 'INVOICE_GENERATED'
      }
    });
  } catch (error) {
    console.error('Approve endpoint error:', error);
    res.status(500).json({ error: 'Failed to approve operational plan.' });
  }
});

/**
 * 6. Reject Operational Plan
 * POST /api/request/:id/reject
 */
app.post('/api/request/:id/reject', async (req, res) => {
  const { id } = req.params;

  try {
    const requestRecord = await Request.findById(id);
    if (!requestRecord) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    requestRecord.status = 'REJECTED';
    if (requestRecord.assessment) {
      requestRecord.assessment.status = 'REJECTED';
      requestRecord.markModified('assessment');
    }
    await requestRecord.save();

    // Audit Log
    await AuditLog.create({
      requestId: requestRecord._id,
      action: 'REJECTED'
    });

    res.json({
      success: true,
      message: 'Intake rejected. Operational plan discarded.'
    });
  } catch (error) {
    console.error('Reject endpoint error:', error);
    res.status(500).json({ error: 'Failed to reject operational plan.' });
  }
});

/**
 * 7. Reset DB State (Helper for manual testing)
 * POST /api/reset
 */
app.post('/api/reset', async (req, res) => {
  try {
    // We can just run the seed logic
    // But since seed.js is a separate script, we can clean up resources here
    await Stand.updateMany({}, { occupied: false, availableFrom: "" });
    // Keep some stands occupied to make test scenarios work
    await Stand.findOneAndUpdate({ name: "Stand D1" }, { occupied: true, availableFrom: "16:30" });
    await Stand.findOneAndUpdate({ name: "Stand D2" }, { occupied: true, availableFrom: "15:45" });
    await Stand.findOneAndUpdate({ name: "Stand D6" }, { occupied: true, availableFrom: "17:00" });

    await FuelTruck.updateMany({}, { available: true });
    await FuelTruck.findOneAndUpdate({ name: "Fuel Truck 3" }, { available: false });
    await FuelTruck.findOneAndUpdate({ name: "Fuel Truck 5" }, { available: false });

    await GroundCrew.updateMany({}, { available: true });
    await GroundCrew.findOneAndUpdate({ name: "Ground Crew C" }, { available: false });
    await GroundCrew.findOneAndUpdate({ name: "Ground Crew E" }, { available: false });
    await GroundCrew.findOneAndUpdate({ name: "Ground Crew H" }, { available: false });

    // Mark existing request assessments back to NULL and status to PENDING
    await Request.updateMany({}, { status: 'PENDING', assessment: null });

    res.json({ success: true, message: 'Airport resource states reset successfully.' });
  } catch (error) {
    console.error('Reset database state error:', error);
    res.status(500).json({ error: 'Failed to reset airport state.' });
  }
});

// Start listening
app.listen(PORT, () => {
  console.log(`AI Airport Intake backend listening on http://localhost:${PORT}`);
});
