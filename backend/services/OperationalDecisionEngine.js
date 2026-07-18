import { OllamaService } from './OllamaService.js';

export class OperationalDecisionEngine {
  /**
   * Generates the final operational assessment using Ollama Qwen 3.5 27B
   * @param {object} flight - Extracted flight details
   * @param {object} validation - Validation results (errors & warnings)
   * @param {object} airportState - Complete airport state snapshot
   * @param {object} triage - Triage groups (critical, medium, low services)
   * @param {Array<string>} conflicts - Pre-detected conflicts
   * @returns {Promise<object>} Unified decision output
   */
  static async generateAssessment(flight, validation, airportState, triage, conflicts) {
    const systemPrompt = `You are the core Operational Decision Engine of an AI Airport Intake system.
Your job is to analyze an incoming flight request alongside the current airport resources, validations, triage levels, and conflicts, and produce a unified operational assessment.

Calculate:
1. Operational Readiness Score (0-100):
   - Start at 100.
   - Deduct 25 points for any unresolved CRITICAL service shortage (e.g. no parking stand, no fuel truck, no ground crew).
   - Deduct 10 points for any MEDIUM priority shortage (e.g. security check delays).
   - Deduct 5 points for any LOW priority service shortage (e.g. VIP lounge closed).
   - Deduct 15 points for severe validation errors.
   - Deduct 5 points for validation warnings.
   - Ensure the score is an integer between 0 and 100.
2. Risk Level: "LOW", "MEDIUM", or "HIGH" based on conflicts and shortages.
3. Decision Verdict: "APPROVE" or "REJECT".
   - Set to "REJECT" only if there are critical, unresolvable validation errors (e.g. invalid airport XYZ, missing flight numbers completely) or if CRITICAL resource constraints cannot be worked around (readiness score is below 50).
   - Suggest alternative parking stands or delay adjustments to change a REJECT to an APPROVE where possible.
4. Reasoning: Array of strings explaining the status of each check. Use bullet marks with indicator emojis (e.g. "✓ Stand conflict resolved by assigning A4", "✓ Fuel Truck 1 allocated", "⚠ VIP Lounge unavailable (Low Priority)", "✗ Invalid Airport XYZ (Critical)").
5. Alternative Plan: Propose assignments of stands, fuel trucks, ground crews, schedule adjustments (e.g. "None" or "Delay arrival by 5 minutes"), and overall operational impact.

Ensure that if Stand A1 is occupied, you propose an alternate stand from the unoccupied ones:
Available stands: ${JSON.stringify(airportState.stands.filter(s => !s.occupied).map(s => s.name))}
Available fuel trucks: ${JSON.stringify(airportState.fuelTrucks.filter(t => t.available).map(t => t.name))}
Available ground crews: ${JSON.stringify(airportState.groundCrews.filter(c => c.available).map(c => c.name))}

You MUST return ONLY a JSON object conforming exactly to this structure:
{
  "readinessScore": 92,
  "riskLevel": "LOW",
  "verdict": "APPROVE",
  "reasoning": [
    "✓ Stand conflict resolved by assigning Stand A4",
    "✓ Fuel Truck 2 allocated successfully",
    "✓ Ground Crew B allocated successfully",
    "⚠ VIP Lounge unavailable (Low Priority - catering/resting on board)"
  ],
  "alternativePlan": {
    "assignedStand": "Stand A4",
    "assignedFuelTruck": "Fuel Truck 2",
    "assignedGroundCrew": "Ground Crew B",
    "scheduleAdjustment": "None (on-time arrival)",
    "operationalImpact": "LOW"
  }
}`;

    const userPrompt = `Generate the operational assessment for:
Flight details: ${JSON.stringify(flight)}
Validation results: ${JSON.stringify(validation)}
Pre-detected conflicts: ${JSON.stringify(conflicts)}
Triage structure: ${JSON.stringify(triage)}
Airport capacity state: ${JSON.stringify(airportState.capacity)}
`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ];

    try {
      const responseText = await OllamaService.chat(messages, true);
      const assessmentJson = JSON.parse(responseText.trim());
      
      // Post-process to ensure fields are valid and fallback if needed
      return {
        readinessScore: Math.max(0, Math.min(100, parseInt(assessmentJson.readinessScore, 10) || 0)),
        riskLevel: assessmentJson.riskLevel || 'MEDIUM',
        verdict: assessmentJson.verdict || assessmentJson.decision || 'APPROVE',
        reasoning: Array.isArray(assessmentJson.reasoning) ? assessmentJson.reasoning : ['Assessment compiled by AI engine.'],
        alternativePlan: assessmentJson.alternativePlan || {
          assignedStand: 'Stand A3',
          assignedFuelTruck: 'Fuel Truck 1',
          assignedGroundCrew: 'Ground Crew A',
          scheduleAdjustment: 'None',
          operationalImpact: 'LOW'
        }
      };
    } catch (error) {
      console.error('OperationalDecisionEngine error:', error);
      // Construct fallback assessment if LLM fails
      const fallbackStand = airportState.stands.find(s => !s.occupied)?.name || 'Stand A3';
      const fallbackTruck = airportState.fuelTrucks.find(t => t.available)?.name || 'Fuel Truck 1';
      const fallbackCrew = airportState.groundCrews.find(c => c.available)?.name || 'Ground Crew A';
      
      const isRejected = validation.errors.length > 0 || conflicts.length > 3;

      return {
        readinessScore: isRejected ? 35 : 70,
        riskLevel: isRejected ? 'HIGH' : 'MEDIUM',
        verdict: isRejected ? 'REJECT' : 'APPROVE',
        reasoning: [
          validation.errors.length > 0 ? `✗ Validation errors present: ${validation.errors.join(', ')}` : '✓ Validations passed',
          conflicts.length > 0 ? `⚠ Conflicts detected: ${conflicts.join(', ')}` : '✓ No resource conflicts',
          'Note: Fallback decision applied due to processing limits.'
        ],
        alternativePlan: {
          assignedStand: fallbackStand,
          assignedFuelTruck: fallbackTruck,
          assignedGroundCrew: fallbackCrew,
          scheduleAdjustment: conflicts.length > 0 ? 'Delay by 10 minutes' : 'None',
          operationalImpact: isRejected ? 'HIGH' : 'MEDIUM'
        }
      };
    }
  }
}
