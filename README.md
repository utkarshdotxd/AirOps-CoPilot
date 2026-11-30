# AirOps CoPilot

An intake agent for airport ground operations. It reads a flight request from an email or PDF, pulls out the
flight details with a local LLM, checks them against live airport resources, and drafts an operational
assessment that an operator approves or rejects.

The sample data models Delhi (DEL) ground handling: parking stands, fuel trucks and ground crew.

## How it works

```
email / PDF ─▶ extract ─▶ validate ─▶ airport snapshot ─▶ conflicts + triage ─▶ assessment ─▶ approve / reject
                (LLM)      (zod)       (MongoDB)            (rules)               (LLM)          (operator)
```

1. **Intake.** `POST /api/upload` takes a PDF, a text or `.eml` file, or raw text, stores it as a pending
   request and writes an audit log entry.
2. **Extraction.** The request text goes to a local model through Ollama (`qwen3:14b` by default) in JSON
   mode. It returns the flight number, ETA, airport, aircraft and passenger count.
3. **Validation.** A Zod schema checks the extracted fields, such as a 3-letter IATA code, and reports errors
   and warnings.
4. **Airport state.** One snapshot of stands, fuel trucks, ground crew, business rules and scheduled flights.
5. **Conflicts and triage.** Rule-based checks catch occupied stands and missing resources, and requested
   services are ranked critical, medium or low from the business rules.
6. **Decision.** Everything goes back to the model, which returns an operational readiness score (0 to 100)
   and an assessment with an alternative plan.
7. **Operator.** Approving a request books the assigned stand and resources. Every step is in the audit log.

## Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), Zod, Multer, pdf-parse
- **LLM:** Ollama, running locally (default model `qwen3:14b`)
- **Frontend:** Next.js 16, React 19

## API

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/api/health` | Backend, model and airport info |
| `POST` | `/api/upload` | New request from a file or text |
| `POST` | `/api/analyze/:id` | Run the pipeline on a request |
| `GET` | `/api/requests` | List requests |
| `GET` | `/api/request/:id` | One request with its assessment |
| `POST` | `/api/request/:id/approve` | Approve and book the assigned resources |
| `POST` | `/api/request/:id/reject` | Reject the assessment |
| `POST` | `/api/reset` | Put every request back to pending (demo) |

## Run it locally

You need Node.js 20 or newer, MongoDB, and Ollama with the model pulled (`ollama pull qwen3:14b`).

```bash
# backend: http://localhost:3001
cd backend
npm install
npm run seed     # sample stands, trucks, crews, business rules and requests
npm run dev

# frontend: http://localhost:3000
cd frontend
npm install
npm run dev
```

`node test-pipeline.js` in `backend/` runs the whole pipeline once against a seeded request.

| Backend variable | Default |
| --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/airport-intake` |
| `OLLAMA_HOST` | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | `qwen3:14b` |
| `OLLAMA_TIMEOUT_MS` | `10000` |
| `PORT` | `3001` |

The frontend reads `NEXT_PUBLIC_BACKEND_URL` (default `http://localhost:3001`). It ships with 20 sample
requests, from routine charters to occupied stands, fuel shortages, MEDEVAC priority, invalid airports and
empty input, so each path through the pipeline can be tried from the UI.
