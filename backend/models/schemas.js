import mongoose from 'mongoose';

const { Schema } = mongoose;

// Requests Collection
const RequestSchema = new Schema({
  originalEmail: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'PROCESSING', 'ASSESSED', 'APPROVED', 'REJECTED'], 
    default: 'PENDING' 
  },
  assessment: { type: Schema.Types.Mixed, default: null },
  createdAt: { type: Date, default: Date.now }
});

// Flights Collection
const FlightSchema = new Schema({
  requestId: { type: Schema.Types.ObjectId, ref: 'Request', required: true },
  flightNumber: { type: String, required: true },
  eta: { type: String, required: true },
  airport: { type: String, required: true },
  aircraft: { type: String, required: true },
  passengers: { type: Number, required: true }
});

// Stands Collection
const StandSchema = new Schema({
  name: { type: String, required: true, unique: true },
  occupied: { type: Boolean, default: false },
  availableFrom: { type: String, default: "" } // e.g. "16:30" or empty if not occupied
});

// Fuel Trucks Collection
const FuelTruckSchema = new Schema({
  name: { type: String, required: true, unique: true },
  available: { type: Boolean, default: true }
});

// Ground Crews Collection
const GroundCrewSchema = new Schema({
  name: { type: String, required: true, unique: true },
  available: { type: Boolean, default: true }
});

// Business Rules Collection
const BusinessRuleSchema = new Schema({
  service: { type: String, required: true, unique: true }, // e.g. "Parking Stand", "Fueling", "Ground Crew", "Security", "Immigration", "VIP Lounge", "Catering"
  priority: { type: String, enum: ['CRITICAL', 'MEDIUM', 'LOW'], required: true }
});

// Audit Logs Collection
const AuditLogSchema = new Schema({
  requestId: { type: Schema.Types.ObjectId, ref: 'Request', required: true },
  action: { type: String, required: true }, // e.g., "UPLOADED", "ANALYZED", "APPROVED", "REJECTED"
  timestamp: { type: Date, default: Date.now }
});

export const Request = mongoose.model('Request', RequestSchema);
export const Flight = mongoose.model('Flight', FlightSchema);
export const Stand = mongoose.model('Stand', StandSchema);
export const FuelTruck = mongoose.model('FuelTruck', FuelTruckSchema);
export const GroundCrew = mongoose.model('GroundCrew', GroundCrewSchema);
export const BusinessRule = mongoose.model('BusinessRule', BusinessRuleSchema);
export const AuditLog = mongoose.model('AuditLog', AuditLogSchema);
