'use client';

import React, { useState, useEffect } from 'react';
import {
  Plane, Upload, Check, AlertTriangle, AlertCircle, Clock,
  Layers, Users, RefreshCw, FileText, CheckCircle2,
  ChevronRight, ArrowRight, Activity, HardDrive, HelpCircle, Server,
  X, WifiOff, MapPin, PlaneLanding
} from 'lucide-react';

// Define the 20 quick test templates matching the backend seed
const MOCK_TEMPLATES = [
  {
    id: 1,
    title: "1. TAJ101 - Low Risk Charter",
    description: "Standard Taj Air flight G550, 8 passengers. Stand D3 available.",
    text: `Subject: Urgent Charter Intake Request - TAJ101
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
Taj Air Ops Team`
  },
  {
    id: 2,
    title: "2. VT-ABC - Stand D1 Occupied",
    description: "Requests Stand D1. D1 is occupied until 16:30. AI proposes Stand D4.",
    text: `Subject: Private Flight Request - VT-ABC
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
SkyJet India`
  },
  {
    id: 3,
    title: "3. JSG202 - Ground Crew A Busy",
    description: "Requests occupied Ground Crew A. AI assigns available Ground Crew B.",
    text: `Subject: Flight Schedule Update - JSG202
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
JetSetGo Ops`
  },
  {
    id: 4,
    title: "4. AI188 - Heavy Fuel Shortage",
    description: "Heavy Boeing 777. Demands dual fuel trucks; only 1 truck available. Risk High.",
    text: `Subject: Urgent Fueling & Parking Request - AI188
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
Air India Dispatch`
  },
  {
    id: 5,
    title: "5. PWH77 - VIP Lounge Closed",
    description: "Helicopter requests VIP Lounge. Lounge is unavailable (low priority rule).",
    text: `Subject: Charter Request - PWH77
From: charter@pawanhans.co.in

DEL Ops,
Charter flight arrival details:
Flight: PWH77
ETA: 15:30
Airport: DEL
Aircraft: Bell 429
Passengers: 3
We need parking, catering, and VIP lounge services.
Pawan Hans Ops`
  },
  {
    id: 6,
    title: "6. TAJ304 - Invalid IATA Airport XYZ",
    description: "Checks validation rules. Airport is XYZ (not DEL). AI flags as critical error.",
    text: `Subject: Flight Request - TAJ304
From: ops@tajair.co.in

Hello,
 Taj Air flight incoming:
Flight: TAJ304
ETA: 18:00
Airport: XYZ
Aircraft: G650
Passengers: 14
Please confirm stand availability.
Thanks.`
  },
  {
    id: 7,
    title: "7. Universal Aviation - Missing Flight Tag",
    description: "No Flight Number. Generates validation warnings and temporary assignment.",
    text: `Subject: Incoming Gulfstream Request
From: handling@universalaviation.co.in

Ops,
We have a Gulfstream G650 incoming at 19:30 tonight.
Airport: DEL
Passengers: 12
Requesting stand and catering.
Universal Aviation India`
  },
  {
    id: 8,
    title: "8. COA99 - High Passenger Load",
    description: "Airbus charter, 42 passengers. Flags medium triage check for immigration.",
    text: `Subject: Large Group Charter - COA99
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
Club One Air`
  },
  {
    id: 9,
    title: "9. 6E412 - Weather Diversion",
    description: "IndiGo diversion from Jaipur (JAI). 180 passengers. High priority gates check.",
    text: `Subject: Weather Diversion Request - 6E412
From: dispatch@goindigo.in

Emergency Ops DEL,
Requesting diversion handling due to bad weather at Jaipur (JAI):
Flight: 6E412
ETA: 23:45
Airport: DEL
Aircraft: Airbus A320neo
Passengers: 180
Require immediate stand assignment and ground crews. No fueling needed.
IndiGo Dispatch`
  },
  {
    id: 10,
    title: "10. Blank Content",
    description: "Tests critical empty input validation check.",
    text: `Subject: Blank Request
This message contains no relevant flight information. Let us know if you have any questions.`
  },
  {
    id: 11,
    title: "11. IAF01 - High Security BBJ",
    description: "State diplomatic flight. Triggers MEDIUM security and customs check.",
    text: `Subject: VIP State Visit - IAF01
From: embassy-dispatch@mea.gov.in

Security Ops,
VIP state flight details:
Flight: IAF01
ETA: 16:20
Airport: DEL
Aircraft: Boeing 737-BBJ
Passengers: 15
Require VIP lounge, high security escort, customs, and fueling.
State Protocol`
  },
  {
    id: 12,
    title: "12. VT-JET - Challenger 350",
    description: "Standard business jet, clean clearance.",
    text: `Subject: Flight Booking - VT-JET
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
Indus Charters`
  },
  {
    id: 13,
    title: "13. ADB302 - Heavy Stand Occupied",
    description: "Antonov heavy freighter requests Stand D10 (unoccupied). Checks availability.",
    text: `Subject: Antonov Cargo Arrival - ADB302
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
Antonov Logistics`
  },
  {
    id: 14,
    title: "14. Cessna 172 - Missing Data",
    description: "Only aircraft specified. Validates extraction limitations.",
    text: `Subject: Booking
From: anonymous@flights.com

Just letting you know we are coming at 16:00.
Aircraft: Cessna 172.`
  },
  {
    id: 15,
    title: "15. AMB44 - MEDEVAC Priority",
    description: "Urgent emergency medical flight. Direct priority landing and customs assignment.",
    text: `Subject: MEDEVAC - Lifeguard 44
From: dispatch@aeromedindia.com

URGENT MEDICAL FLIGHT
Flight: AMB44
ETA: 15:15
Airport: DEL
Aircraft: Beechcraft King Air 200
Passengers: 3 (1 patient, 2 medical crew)
We require immediate medical parking, priority customs, and fuel. Ambulance coordinates at Stand D2.
AeromedIndia Dispatch`
  },
  {
    id: 16,
    title: "16. GVH10 - Helicopter Shuttle",
    description: "Sikorsky S-76 transfer. High readiness, low service requirement.",
    text: `Subject: Helo Shuttle - GVH10
From: dispatch@globalvectra.com

DEL Duty Ops,
Helicopter shuttle:
Flight: GVH10
ETA: 16:00
Airport: DEL
Aircraft: Sikorsky S-76
Passengers: 6
Require helipad parking and ground crew.
Global Vectra Helicorp Dispatch`
  },
  {
    id: 17,
    title: "17. AI012 - Massive Passenger Charter",
    description: "Air India Airbus A350 charter. High capacity stand, check terminal.",
    text: `Subject: Airbus Charter - AI012
From: ops@airindia.in

Duty Officer,
Air India flight AI012 charter:
Flight: AI012
ETA: 17:15
Airport: DEL
Aircraft: Airbus A350-900
Passengers: 320
Please confirm stand and fuel support availability.
Air India Ops`
  },
  {
    id: 18,
    title: "18. SG555 - Empty SpiceJet Ferry",
    description: "SpiceJet Boeing 737, 0 passengers. Checks crew only rules.",
    text: `Subject: Ferry Flight - SG555
From: maintenance@spicejet.com

Ops,
SpiceJet ferry flight for maintenance:
Flight: SG555
ETA: 16:10
Airport: DEL
Aircraft: Boeing 737-800
Passengers: 0 (ferry crew only)
Requires Stand D8 and ground crew. No fueling or VIP lounge requested.
SpiceJet Maintenance`
  },
  {
    id: 19,
    title: "19. Taj Air Duplicate",
    description: "Repeated request. Tests database request listings.",
    text: `Subject: Charter Request Duplicate - TAJ101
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
Taj Air Ops Team`
  },
  {
    id: 20,
    title: "20. IAF991 - Military Transport",
    description: "IAF C-17 heavy transport. Flags security and military stand parking.",
    text: `Subject: Military Transport - IAF991
From: dispatch@iaf.gov.in

CLASSIFIED INTAKE
Flight: IAF991
ETA: 16:45
Airport: DEL
Aircraft: C-17 Globemaster III
Passengers: 25
Military cargo/personnel transport. Require stand parking, ground crew, and high security.
IAF Airlift Dispatch`
  }
];

const TIMELINE_STEPS = [
  "Reading Email & Checking Formats",
  "Extracting Flight Details via AI",
  "Validating Flight Information Schema",
  "Loading Live Airport State Snapshot",
  "Detecting Resource Conflict Conditions",
  "Evaluating Alternative Stand Allocations",
  "Calculating Operational Readiness Score",
  "Generating Operational Plan & Verdict"
];

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

type Assessment = {
  requestId: string;
  flight: { flightNumber: string; eta: string; airport: string; aircraft: string; passengers: number };
  validation: { isValid: boolean; errors: string[]; warnings: string[] };
  airportState: {
    capacity: Record<'crewUtilityRate' | 'fuelTruckUtilityRate' | 'occupiedStands' | 'standOccupancyRate' | 'totalCrews' | 'totalFuelTrucks' | 'totalStands', number>;
    fuelTrucks: { available: boolean }[];
    groundCrews: { available: boolean }[];
    currentFlights?: { flightNumber: string; eta: string; aircraft: string; passengers: number }[];
  };
  conflicts: string[];
  triage: { critical: string[]; medium: string[]; low: string[] };
  decision: {
    readinessScore: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    verdict: 'APPROVE' | 'REJECT';
    reasoning: string[];
    alternativePlan?: {
      assignedStand?: string;
      assignedFuelTruck?: string;
      assignedGroundCrew?: string;
      scheduleAdjustment?: string;
      operationalImpact?: 'LOW' | 'MEDIUM' | 'HIGH';
    };
  };
};

type RecentRequest = {
  _id: string;
  status: string;
  assessment?: { flight?: { flightNumber?: string; aircraft?: string } };
};

type HealthInfo = {
  status: string;
  model: string;
  airport: string;
  airportName: string;
  region: string;
  timezone: string;
};

type Toast = { id: number; message: string; variant: 'success' | 'error' | 'info' };

let toastCounter = 0;

export default function Home() {
  const [step, setStep] = useState(1);
  const [inputText, setInputText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [timelineIndex, setTimelineIndex] = useState(0);
  const [assessment, setAssessment] = useState<Assessment | null>(null);

  // Dashboard states
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [isSystemResetting, setIsSystemResetting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  // System status
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const [istTime, setIstTime] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, variant: Toast['variant'] = 'info') => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchRecentRequests = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/requests`);
      if (res.ok) {
        const data = await res.json();
        setRecentRequests(data);
        setIsBackendOnline(true);
      }
    } catch (err) {
      console.error("Failed to load requests list", err);
      setIsBackendOnline(false);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const fetchHealth = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/health`);
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
        setIsBackendOnline(true);
      } else {
        setIsBackendOnline(false);
      }
    } catch (err) {
      console.error("Failed to reach backend health endpoint", err);
      setIsBackendOnline(false);
    }
  };

  // Load recent requests & system health on startup.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchRecentRequests();
      fetchHealth();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Live IST clock, matching the Indira Gandhi International Airport timezone.
  useEffect(() => {
    const updateClock = () => {
      setIstTime(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).format(new Date())
      );
    };
    updateClock();
    const interval = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleTemplateSelect = (templateText: string) => {
    setInputText(templateText);
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsAnalyzing(true);
    setStep(2);
    setTimelineIndex(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // 1. Upload request
      const uploadRes = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.ok) {
        throw new Error('Upload failed');
      }

      const uploadData = await uploadRes.json();
      // Start timeline animation sequence
      animateTimeline(uploadData.requestId);
    } catch (err) {
      console.error(err);
      showToast("Failed to upload file. Please check if the backend is running on port 3001.", 'error');
      setStep(1);
      setIsAnalyzing(false);
    }
  };

  const handleTextSubmit = async () => {
    if (!inputText.trim()) {
      showToast("Please paste flight details or select a template first.", 'error');
      return;
    }

    setIsAnalyzing(true);
    setStep(2);
    setTimelineIndex(0);

    try {
      // 1. Send text input
      const res = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText })
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const uploadData = await res.json();
      // Start timeline animation sequence
      animateTimeline(uploadData.requestId);
    } catch (err) {
      console.error(err);
      showToast("Failed to send details. Verify if the backend is active on port 3001.", 'error');
      setStep(1);
      setIsAnalyzing(false);
    }
  };

  const animateTimeline = (reqId: string) => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx++;
      if (currentIdx < TIMELINE_STEPS.length) {
        setTimelineIndex(currentIdx);
      } else {
        clearInterval(interval);
        // Call analysis endpoint
        triggerAnalysis(reqId);
      }
    }, 450); // 450ms per timeline item sweep
  };

  const triggerAnalysis = async (reqId: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/analyze/${reqId}`, {
        method: 'POST'
      });

      if (!res.ok) {
        throw new Error('Analysis pipeline failed');
      }

      const data = await res.json();
      setAssessment(data);
      setStep(3); // Jump to Dashboard Screen 3
      fetchRecentRequests();
    } catch (err) {
      console.error(err);
      showToast(`AI assessment failed. Make sure Ollama has ${health?.model || 'the configured model'} pulled.`, 'error');
      setStep(1);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApprove = async () => {
    if (!assessment) return;
    setIsApproving(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/request/${assessment.requestId}/approve`, {
        method: 'POST'
      });
      if (res.ok) {
        setStep(4); // Jump to Success Screen 4
        fetchRecentRequests();
      } else {
        showToast("Failed to submit approval.", 'error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!assessment) return;
    setIsRejecting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/request/${assessment.requestId}/reject`, {
        method: 'POST'
      });
      if (res.ok) {
        showToast("Operational plan rejected.", 'info');
        setStep(1);
        setAssessment(null);
        fetchRecentRequests();
      } else {
        showToast("Failed to reject.", 'error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRejecting(false);
    }
  };

  const handleResetState = async () => {
    setIsSystemResetting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/reset`, { method: 'POST' });
      if (res.ok) {
        showToast("Airport resource states & request flags reset successfully.", 'success');
        fetchRecentRequests();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSystemResetting(false);
    }
  };

  const handleLoadExistingRequest = async (reqId: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/request/${reqId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.assessment) {
          setAssessment(data.assessment);
          setStep(3);
        } else {
          // If uploaded but not analyzed yet, run analysis
          setIsAnalyzing(true);
          setStep(2);
          setTimelineIndex(0);
          animateTimeline(reqId);
        }
      }
    } catch (err) {
      console.error("Failed to load existing request", err);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 px-4 py-3 rounded-lg border backdrop-blur-md shadow-xl text-xs font-mono animate-[fadeIn_0.2s_ease-out] ${
              toast.variant === 'success' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300' :
              toast.variant === 'error' ? 'bg-red-950/90 border-red-500/40 text-red-300' :
              'bg-slate-900/90 border-cyan-500/30 text-cyan-200'
            }`}
          >
            {toast.variant === 'success' ? <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" /> :
             toast.variant === 'error' ? <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" /> :
             <Activity className="h-4 w-4 flex-shrink-0 mt-0.5" />}
            <span className="flex-1">{toast.message}</span>
            <button onClick={() => dismissToast(toast.id)} className="text-slate-500 hover:text-slate-300 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Tricolor accent bar */}
      <div className="h-[3px] w-full flex sticky top-0 z-50">
        <div className="flex-1 bg-orange-500" />
        <div className="flex-1 bg-slate-100" />
        <div className="flex-1 bg-emerald-600" />
      </div>

      {/* Header bar */}
      <header className="border-b border-cyan-500/20 bg-slate-950/80 backdrop-blur-md px-6 py-4 sticky top-[3px] z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center relative overflow-hidden">
              <div className="radar-sweep-line" />
              <Plane className="h-5 w-5 text-cyan-400 relative z-10 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wider text-cyan-400 font-mono">AirOps CoPilot</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-orange-400" />
                <span>Indira Gandhi Intl (DEL) &middot; New Delhi, India</span>
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-3">
            <span className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-slate-300">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>{istTime || '--:--:--'} IST</span>
            </span>
            <span className={`flex items-center space-x-2 px-3 py-1.5 rounded bg-slate-900 border text-xs font-mono ${
              isBackendOnline ? 'border-cyan-500/20 text-cyan-300' : 'border-red-500/30 text-red-400'
            }`}>
              {isBackendOnline ? (
                <>
                  <Activity className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                  <span>OLLAMA: {(health?.model || 'connecting...').toUpperCase()}</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-red-400" />
                  <span>BACKEND OFFLINE</span>
                </>
              )}
            </span>
            <button
              onClick={handleResetState}
              disabled={isSystemResetting}
              className="px-3 py-1.5 rounded bg-slate-900/60 hover:bg-slate-900 border border-slate-700 hover:border-cyan-500/40 text-xs font-mono text-slate-300 flex items-center space-x-2 transition cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${isSystemResetting ? 'animate-spin' : ''}`} />
              <span>RESET DATABASE</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main body wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col justify-center">

        {/* SCREEN 1: UPLOAD & TEMPLATE SELECTION */}
        {step === 1 && (
          <div className="my-6">
            {!isBackendOnline && (
              <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-red-950/20 border border-red-500/30 text-red-300 text-sm font-mono">
                <WifiOff className="h-5 w-5 flex-shrink-0" />
                <div>
                  <p className="font-semibold uppercase">Backend Unreachable</p>
                  <p className="text-xs text-red-400/80 mt-0.5">
                    Cannot reach the intake API at {BACKEND_URL}. Start the backend server (npm run dev in /backend) to enable analysis.
                  </p>
                </div>
              </div>
            )}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

            {/* Input Form & Dropzone */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900/45 border border-cyan-500/20 rounded-xl p-6 relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 right-0 h-24 w-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
                
                <h2 className="text-lg font-semibold text-slate-100 flex items-center space-x-2 mb-4">
                  <Upload className="h-5 w-5 text-cyan-400" />
                  <span>Flight Intake Raw Content</span>
                </h2>

                {/* File Dropzone */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-8 mb-4 text-center cursor-pointer transition relative ${
                    dragActive ? 'border-cyan-400 bg-cyan-950/20' : 'border-slate-800 hover:border-cyan-500/30 bg-slate-950/50'
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload"
                    accept=".pdf,.eml,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="p-3 bg-cyan-950/50 rounded-full border border-cyan-500/30 text-cyan-400 animate-pulse">
                        <FileText className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-medium text-slate-300">
                        Drag & drop raw request email, EML or PDF file
                      </p>
                      <p className="text-xs text-slate-500">
                        PDF, EML, or TXT (Max 10MB)
                      </p>
                    </div>
                  </label>
                </div>

                <div className="flex items-center my-4 text-slate-600 font-mono text-xs">
                  <div className="flex-1 h-px bg-slate-800/80" />
                  <span className="px-3">OR PASTE REQUEST EMAIL TEXT BELOW</span>
                  <div className="flex-1 h-px bg-slate-800/80" />
                </div>

                {/* Paste Area */}
                <div className="space-y-4">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Dear DEL Duty Ops, Please schedule a VIP charter flight arrival: Flight Number TAJ101, ETA 16:00, Aircraft G550..."
                    rows={8}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 rounded-lg p-4 text-sm text-slate-300 placeholder-slate-600 focus:outline-none font-mono"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleTextSubmit}
                      disabled={isAnalyzing}
                      className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 text-slate-950 hover:text-black font-semibold text-sm transition flex items-center space-x-2 shadow-lg shadow-cyan-950/20 cursor-pointer"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>ANALYZING INTAKE...</span>
                        </>
                      ) : (
                        <>
                          <span>ANALYZE OPERATIONS PLAN</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="bg-slate-900/45 border border-cyan-500/10 rounded-xl p-6 backdrop-blur-sm">
                <h2 className="text-sm font-bold font-mono tracking-wider text-slate-400 uppercase mb-4 flex items-center space-x-2">
                  <HardDrive className="h-4 w-4 text-cyan-500" />
                  <span>Recent System Intake Requests ({recentRequests.length})</span>
                </h2>
                
                {isLoadingRequests ? (
                  <div className="space-y-2 animate-pulse">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-8 rounded bg-slate-800/40" />
                    ))}
                  </div>
                ) : recentRequests.length === 0 ? (
                  <div className="text-center py-6 text-slate-600 text-xs font-mono">
                    No intake records found. Select an email template to populate the system.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 pb-2">
                          <th className="pb-2 font-semibold">REQUEST ID</th>
                          <th className="pb-2 font-semibold">EXTRACTED FLIGHT</th>
                          <th className="pb-2 font-semibold">AIRCRAFT</th>
                          <th className="pb-2 font-semibold">STATUS</th>
                          <th className="pb-2 font-semibold text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {recentRequests.slice(0, 5).map((req) => (
                          <tr key={req._id} className="hover:bg-slate-800/10 text-slate-300">
                            <td className="py-2.5 text-slate-500">{req._id.substring(0, 10)}...</td>
                            <td className="py-2.5 text-cyan-400 font-semibold">
                              {req.assessment?.flight?.flightNumber || 'PENDING'}
                            </td>
                            <td className="py-2.5">{req.assessment?.flight?.aircraft || 'PENDING'}</td>
                            <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                req.status === 'APPROVED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' :
                                req.status === 'REJECTED' ? 'bg-red-950 text-red-400 border border-red-900' :
                                req.status === 'ASSESSED' ? 'bg-cyan-950 text-cyan-300 border border-cyan-900' :
                                'bg-slate-900 text-slate-400 border border-slate-800'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                onClick={() => handleLoadExistingRequest(req._id)}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-cyan-400 transition cursor-pointer"
                              >
                                {req.status === 'PENDING' ? 'ANALYZE' : 'VIEW DETAIL'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Template Side Drawer */}
            <div className="bg-slate-900/45 border border-cyan-500/15 rounded-xl p-6 h-[420px] lg:h-[720px] flex flex-col backdrop-blur-sm">
              <h2 className="text-sm font-bold font-mono tracking-wider text-cyan-400 uppercase mb-2 flex items-center space-x-2">
                <HelpCircle className="h-4.5 w-4.5 text-cyan-400" />
                <span>Quick Test Templates</span>
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Select an operational request scenario to automatically fill the data input:
              </p>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {MOCK_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => handleTemplateSelect(tmpl.text)}
                    className="w-full text-left p-3 rounded-lg bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 hover:border-cyan-500/40 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-300 font-mono group-hover:text-cyan-400">
                        {tmpl.title}
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition" />
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {tmpl.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
          </div>
        )}

        {/* SCREEN 2: HIGH-FIDELITY AI ANALYSIS TIMELINE */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto my-12 bg-slate-900/60 border border-cyan-500/25 rounded-2xl p-8 backdrop-blur-md relative overflow-hidden shadow-2xl">
            {/* Background scanner line effect */}
            <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent top-0 animate-pulse pointer-events-none" />
            
            <div className="text-center mb-8">
              <div className="inline-flex p-3 bg-cyan-950/50 rounded-full border border-cyan-500/25 text-cyan-400 mb-4 animate-spin">
                <RefreshCw className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-wider font-mono text-cyan-400 uppercase">AI Assessment Processing</h2>
              <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">Operational Intake Agent Pipeline</p>
            </div>

            <div className="space-y-4">
              {TIMELINE_STEPS.map((label, idx) => {
                const isCompleted = idx < timelineIndex;
                const isCurrent = idx === timelineIndex;
                
                return (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-between p-3 rounded-lg border transition ${
                      isCurrent ? 'bg-cyan-950/20 border-cyan-400/40 text-cyan-300 font-semibold' :
                      isCompleted ? 'bg-slate-900/40 border-emerald-500/10 text-slate-400' :
                      'bg-slate-950/20 border-slate-900 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono ${
                        isCompleted ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30' :
                        isCurrent ? 'bg-cyan-950 text-cyan-400 border border-cyan-400 animate-pulse' :
                        'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <span className="text-sm font-mono">{label}</span>
                    </div>

                    <div>
                      {isCompleted && (
                        <span className="text-xs text-emerald-400 font-bold tracking-widest uppercase flex items-center space-x-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>OK</span>
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-xs text-cyan-400 font-bold tracking-widest uppercase animate-pulse flex items-center space-x-1">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>RUNNING</span>
                        </span>
                      )}
                      {!isCompleted && !isCurrent && (
                        <span className="text-xs text-slate-700 font-bold uppercase tracking-wider">QUEUED</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>TARGET INSTANCE: DEL-OPS-1</span>
              <span>ENGINE: {(health?.model || 'CONNECTING...').toUpperCase()}</span>
            </div>
          </div>
        )}

        {/* SCREEN 3: ASSESSMENT DASHBOARD */}
        {step === 3 && assessment && (
          <div className="my-6 space-y-6">
            
            {/* Top Overview Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-slate-900/60 border border-cyan-500/20 rounded-xl backdrop-blur-sm gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-xs text-cyan-400 font-mono uppercase tracking-widest">Assessment Loaded</span>
                </div>
                <h2 className="text-2xl font-black text-slate-100 font-mono tracking-tight mt-1">
                  FLIGHT ASSESSMENT: <span className="text-cyan-400">{assessment.flight.flightNumber}</span>
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  REQUEST ID: {assessment.requestId} • ASSESSED AT: {new Date().toLocaleTimeString()}
                </p>
              </div>

              {/* Back to upload button */}
              <button 
                onClick={() => { setStep(1); setAssessment(null); }}
                className="px-3.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-400 hover:text-slate-200 hover:border-slate-700 transition cursor-pointer"
              >
                ← INTAKE CONSOLE
              </button>
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* LEFT & CENTER SECTIONS (2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Flight & Airport State */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Flight Info Details */}
                  <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 relative overflow-hidden backdrop-blur-sm">
                    <div className="absolute top-0 right-0 p-3 text-slate-800">
                      <Plane className="h-16 w-16" />
                    </div>
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 mb-4">
                      Flight Information
                    </h3>

                    <div className="space-y-3 font-mono relative z-10">
                      <div className="flex justify-between border-b border-slate-800/80 pb-2">
                        <span className="text-slate-500">Flight Code</span>
                        <span className="text-slate-200 font-bold">{assessment.flight.flightNumber}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800/80 pb-2">
                        <span className="text-slate-500">ETA Window</span>
                        <span className="text-cyan-400 font-bold flex items-center space-x-1">
                          <Clock className="h-3.5 w-3.5 mr-1" />
                          <span>{assessment.flight.eta}</span>
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800/80 pb-2">
                        <span className="text-slate-500">Airport Code</span>
                        <span className="text-slate-200 font-semibold">{assessment.flight.airport}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-800/80 pb-2">
                        <span className="text-slate-500">Aircraft Model</span>
                        <span className="text-slate-200">{assessment.flight.aircraft}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Passengers</span>
                        <span className="text-slate-200 flex items-center space-x-1">
                          <Users className="h-3.5 w-3.5 mr-1 text-slate-400" />
                          <span>{assessment.flight.passengers}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Resource Status */}
                  <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 mb-4 flex items-center justify-between">
                      <span>Airport Resource Status</span>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-normal">Active System Snapshot</span>
                    </h3>

                    <div className="space-y-3 font-mono text-xs">
                      {/* Stands indicator */}
                      <div>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-slate-500">Parking Stands Occupancy</span>
                          <span className="text-slate-300">
                            {assessment.airportState.capacity.occupiedStands}/{assessment.airportState.capacity.totalStands} Occupied
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${assessment.airportState.capacity.standOccupancyRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Fuel trucks */}
                      <div>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-slate-500">Fuel Trucks Service Load</span>
                          <span className="text-slate-300">
                            {assessment.airportState.fuelTrucks.filter((t) => !t.available).length}/{assessment.airportState.capacity.totalFuelTrucks} Busy
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className="bg-blue-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${assessment.airportState.capacity.fuelTruckUtilityRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Crews */}
                      <div>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-slate-500">Ground Crews Dispatch</span>
                          <span className="text-slate-300">
                            {assessment.airportState.groundCrews.filter((c) => !c.available).length}/{assessment.airportState.capacity.totalCrews} Busy
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="bg-amber-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${assessment.airportState.capacity.crewUtilityRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Live ground traffic */}
                      {assessment.airportState.currentFlights && assessment.airportState.currentFlights.length > 0 && (
                        <div className="pt-2 border-t border-slate-800/80">
                          <span className="text-slate-500 flex items-center space-x-1.5 mb-2">
                            <PlaneLanding className="h-3.5 w-3.5" />
                            <span>Live Ground Traffic</span>
                          </span>
                          <div className="space-y-1">
                            {assessment.airportState.currentFlights
                              .filter((f) => f.flightNumber !== assessment.flight.flightNumber)
                              .slice(0, 4)
                              .map((f, idx) => (
                                <div key={idx} className="flex justify-between text-[11px] text-slate-400 bg-slate-950/50 px-2 py-1 rounded border border-slate-900">
                                  <span className="text-slate-300 font-semibold">{f.flightNumber}</span>
                                  <span>{f.aircraft}</span>
                                  <span className="text-slate-500">{f.eta}</span>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Conflict Detection Alert box */}
                <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 mb-3">
                    Conflict Detection Analysis
                  </h3>

                  {assessment.conflicts.length === 0 ? (
                    <div className="flex items-center space-x-3 p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/25 text-emerald-400 text-xs font-mono">
                      <Check className="h-5 w-5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold uppercase">No Immediate Conflicts Detected</p>
                        <p className="text-[11px] text-emerald-500/80 mt-0.5">All direct requested assets match unoccupied resources in active time bands.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3 p-3 rounded-lg bg-amber-950/20 border border-amber-500/25 text-amber-400 text-xs font-mono">
                        <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold uppercase">{assessment.conflicts.length} Conflict Warnings Flagged</p>
                          <p className="text-[11px] text-amber-500/70 mt-0.5">AI engine has detected resource blockages. Assessing alternative resolution paths below.</p>
                        </div>
                      </div>
                      
                      <div className="space-y-1.5 pl-2 border-l-2 border-amber-500/30">
                        {assessment.conflicts.map((conf: string, idx: number) => (
                          <div key={idx} className="flex items-start space-x-2 text-xs font-mono text-slate-300 py-1">
                            <span className="text-amber-500">•</span>
                            <span>{conf}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Validation warnings / errors */}
                  {(!assessment.validation.isValid || assessment.validation.warnings.length > 0) && (
                    <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2">
                      {assessment.validation.errors.map((err: string, idx: number) => (
                        <div key={idx} className="flex items-center space-x-2 p-2 rounded bg-red-950/15 border border-red-500/25 text-red-400 text-xs font-mono">
                          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                          <span><strong>Blocker:</strong> {err}</span>
                        </div>
                      ))}
                      {assessment.validation.warnings.map((warn: string, idx: number) => (
                        <div key={idx} className="flex items-center space-x-2 p-2 rounded bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
                          <span><strong>Advisory:</strong> {warn}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Service Priority & Triage */}
                <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 mb-4 flex items-center space-x-2">
                    <Layers className="h-4.5 w-4.5 text-cyan-400" />
                    <span>Priority Triage Level Classification</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
                    {/* Critical */}
                    <div className="p-3.5 rounded-lg bg-red-950/10 border border-red-500/10">
                      <span className="text-[10px] uppercase font-bold text-red-400 tracking-wider flex items-center space-x-1.5 mb-2">
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                        <span>🔴 CRITICAL (Blockers)</span>
                      </span>
                      <div className="space-y-1.5 text-xs text-slate-300">
                        {assessment.triage.critical.map((s: string, i: number) => (
                          <div key={i} className="flex justify-between items-center">
                            <span>{s}</span>
                            <span className="text-[10px] text-red-500/80 bg-red-950/30 px-1 border border-red-900/30 rounded">CRIT</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Medium */}
                    <div className="p-3.5 rounded-lg bg-amber-950/10 border border-amber-500/10">
                      <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider flex items-center space-x-1.5 mb-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span>🟠 MEDIUM (Action Required)</span>
                      </span>
                      <div className="space-y-1.5 text-xs text-slate-300">
                        {assessment.triage.medium.map((s: string, i: number) => (
                          <div key={i} className="flex justify-between items-center">
                            <span>{s}</span>
                            <span className="text-[10px] text-amber-500/80 bg-amber-950/30 px-1 border border-amber-900/30 rounded">MED</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Low */}
                    <div className="p-3.5 rounded-lg bg-emerald-950/10 border border-emerald-500/10">
                      <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center space-x-1.5 mb-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>🟢 LOW (Optional/Advisory)</span>
                      </span>
                      <div className="space-y-1.5 text-xs text-slate-300">
                        {assessment.triage.low.map((s: string, i: number) => (
                          <div key={i} className="flex justify-between items-center">
                            <span>{s}</span>
                            <span className="text-[10px] text-emerald-500/80 bg-emerald-950/30 px-1 border border-emerald-900/30 rounded">LOW</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* RIGHT SECTION: AI DECISION & ASSIGNMENT PLAN */}
              <div className="space-y-6">
                
                {/* circular gauge & verdict */}
                <div className="bg-slate-900/45 border border-cyan-500/20 rounded-xl p-6 text-center backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
                  
                  <h3 className="text-xs font-bold font-mono tracking-widest text-slate-500 uppercase mb-4">
                    AI Readiness assessment
                  </h3>

                  {/* Circular Dial */}
                  <div className="relative inline-flex items-center justify-center mb-4">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="rgba(15, 23, 42, 0.8)"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke={
                          assessment.decision.readinessScore >= 80 ? '#10b981' :
                          assessment.decision.readinessScore >= 50 ? '#f59e0b' : '#ef4444'
                        }
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 54}
                        strokeDashoffset={2 * Math.PI * 54 * (1 - assessment.decision.readinessScore / 100)}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-3xl font-black font-mono tracking-tighter text-slate-100">
                        {assessment.decision.readinessScore}%
                      </span>
                      <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-widest mt-0.5">
                        READINESS
                      </span>
                    </div>
                  </div>

                  {/* Verdict indicators */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="p-3 bg-slate-950/60 rounded border border-slate-800 text-center">
                      <p className="text-[10px] text-slate-500 font-mono uppercase">RISK LEVEL</p>
                      <p className={`text-sm font-black font-mono tracking-wide mt-0.5 ${
                        assessment.decision.riskLevel === 'LOW' ? 'text-emerald-400' :
                        assessment.decision.riskLevel === 'MEDIUM' ? 'text-amber-400' : 'text-red-400'
                      }`}>
                        {assessment.decision.riskLevel}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-950/60 rounded border border-slate-800 text-center">
                      <p className="text-[10px] text-slate-500 font-mono uppercase">DECISION</p>
                      <p className={`text-sm font-black font-mono tracking-wide mt-0.5 ${
                        assessment.decision.verdict === 'APPROVE' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {assessment.decision.verdict}
                      </p>
                    </div>
                  </div>

                  {/* Audit Actions */}
                  <div className="flex space-x-3 mt-4">
                    <button
                      onClick={handleReject}
                      disabled={isRejecting || isApproving}
                      className="flex-1 py-2.5 rounded-lg border border-red-500/30 hover:border-red-500 bg-red-950/10 hover:bg-red-950/30 text-red-400 text-xs font-bold font-mono tracking-widest transition cursor-pointer"
                    >
                      {isRejecting ? 'REJECTING...' : 'REJECT PLAN'}
                    </button>
                    <button
                      onClick={handleApprove}
                      disabled={isApproving || isRejecting}
                      className="flex-1 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 hover:text-black text-xs font-bold font-mono tracking-widest transition shadow-lg shadow-cyan-950/30 cursor-pointer"
                    >
                      {isApproving ? 'APPROVING...' : 'APPROVE PLAN'}
                    </button>
                  </div>
                </div>

                {/* AI Alternative Resource Plan */}
                <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 backdrop-blur-sm space-y-4">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 flex items-center space-x-2">
                    <Layers className="h-4.5 w-4.5 text-cyan-400" />
                    <span>Proposed Alternative Allocation</span>
                  </h3>

                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-900">
                      <span className="text-slate-500">Assigned Stand</span>
                      <span className="text-cyan-400 font-bold">
                        {assessment.decision.alternativePlan?.assignedStand || 'None'}
                      </span>
                    </div>

                    <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-900">
                      <span className="text-slate-500">Fuel Allocation</span>
                      <span className="text-slate-300">
                        {assessment.decision.alternativePlan?.assignedFuelTruck || 'None'}
                      </span>
                    </div>

                    <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-900">
                      <span className="text-slate-500">Ground Handling</span>
                      <span className="text-slate-300">
                        {assessment.decision.alternativePlan?.assignedGroundCrew || 'None'}
                      </span>
                    </div>

                    <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-900">
                      <span className="text-slate-500">Schedule Adjust</span>
                      <span className="text-amber-400">
                        {assessment.decision.alternativePlan?.scheduleAdjustment || 'None'}
                      </span>
                    </div>

                    <div className="flex justify-between p-2 rounded bg-slate-950 border border-slate-900">
                      <span className="text-slate-500">Ops Impact</span>
                      <span className={`font-semibold ${
                        assessment.decision.alternativePlan?.operationalImpact === 'LOW' ? 'text-emerald-400' :
                        assessment.decision.alternativePlan?.operationalImpact === 'MEDIUM' ? 'text-amber-400' : 'text-red-400'
                      }`}>
                        {assessment.decision.alternativePlan?.operationalImpact || 'LOW'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI Reasoning log */}
                <div className="bg-slate-900/45 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-400 mb-3">
                    AI Decision Reasoning logs
                  </h3>
                  
                  <div className="space-y-2">
                    {assessment.decision.reasoning.map((item: string, index: number) => (
                      <div key={index} className="flex items-start space-x-2 text-xs font-mono text-slate-300 bg-slate-950/40 p-2.5 rounded border border-slate-900">
                        <span className="text-slate-500 mt-0.5">{index + 1}.</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* SCREEN 4: SUCCESS SYSTEM UPDATES ANIMATION */}
        {step === 4 && (
          <div className="max-w-xl mx-auto my-12 bg-slate-900/60 border border-cyan-500/25 rounded-2xl p-8 text-center backdrop-blur-md relative overflow-hidden shadow-2xl">
            {/* Success particle effects style */}
            <div className="absolute top-0 right-0 h-32 w-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="p-4 bg-emerald-950/40 border border-emerald-500/35 rounded-full inline-flex text-emerald-400 mb-6 animate-pulse">
              <Check className="h-12 w-12" />
            </div>

            <h2 className="text-2xl font-black font-mono text-slate-100 tracking-tight uppercase">
              Operational Plan Approved
            </h2>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-mono mt-1 mb-8">
              System synchronization completed successfully
            </p>

            <div className="space-y-3.5 text-left font-mono text-xs max-w-sm mx-auto mb-8 border border-slate-800/80 p-5 rounded-lg bg-slate-950/60">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-400 flex items-center space-x-2">
                  <Server className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Amadeus AODB</span>
                </span>
                <span className="text-emerald-400 font-bold">✓ SYNCHRONIZED</span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-400 flex items-center space-x-2">
                  <Layers className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Resource System (RMS)</span>
                </span>
                <span className="text-emerald-400 font-bold">✓ ASSIGNMENTS LOCKED</span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-400 flex items-center space-x-2">
                  <Plane className="h-3.5 w-3.5 text-emerald-500" />
                  <span>FIDS Terminal Boards</span>
                </span>
                <span className="text-emerald-400 font-bold">✓ FLIGHT LISTED</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center space-x-2">
                  <HardDrive className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Billing Ledger</span>
                </span>
                <span className="text-emerald-400 font-bold">✓ INVOICE POSTED</span>
              </div>
            </div>

            <button
              onClick={() => { setStep(1); setAssessment(null); }}
              className="px-6 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 hover:text-black font-bold text-sm tracking-wider uppercase transition shadow-lg shadow-cyan-950/20 cursor-pointer"
            >
              RETURN TO DISPATCH INTAKE
            </button>
          </div>
        )}

      </main>

      {/* Footer log bar */}
      <footer className="border-t border-slate-900 bg-slate-950/50 py-4 px-6 mt-12 text-center text-xs font-mono text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <span>AI OPERATIONAL INTAKE ASSISTANT • INDIRA GANDHI INTERNATIONAL AIRPORT (DEL) CONTROL TERMINAL</span>
          <span className={isBackendOnline ? 'text-cyan-600/80' : 'text-red-500/80'}>
            {isBackendOnline ? 'SYSTEM READY' : 'SYSTEM OFFLINE'} • ALL MOCK INTEGRATIONS SIMULATED
          </span>
        </div>
      </footer>
    </div>
  );
}
