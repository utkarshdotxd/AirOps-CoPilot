import { OllamaService } from './OllamaService.js';

export class ExtractionService {
  /**
   * Extracts flight details from raw email/PDF text using Ollama
   * @param {string} rawText 
   * @returns {Promise<object>} Extracted flight details
   */
  static async extractFlightDetails(rawText) {
    const systemPrompt = `You are an AI airport dispatch assistant. Your job is to extract flight details from unstructured operational requests (emails, memos, etc.) and output a valid JSON object.
    
The JSON object MUST contain exactly these fields:
- flightNumber (string, e.g., "TAJ101" or "6E412". Look for flight tags, private tail numbers like "VT-ABC", or guess/assign one if missing e.g., "TBA100")
- eta (string, e.g., "16:00" or "16:15", extracted from time references)
- airport (string, IATA airport code, e.g., "DEL")
- aircraft (string, e.g., "Gulfstream G550", "Bombardier Global 6000")
- passengers (integer, e.g., 8. If passengers are not mentioned, default to 0)

Return ONLY a valid JSON object. Do not include markdown wraps, explanation or comments outside the JSON structure.`;

    const userPrompt = `Extract flight details from this operational request:
    
-----------------------------------------
${rawText}
-----------------------------------------`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ];

    try {
      const responseText = await OllamaService.chat(messages, true);
      // Parse JSON from response
      const extractedDetails = JSON.parse(responseText.trim());
      
      // Post-process to ensure numbers are typed correctly
      if (extractedDetails.passengers !== undefined) {
        extractedDetails.passengers = parseInt(extractedDetails.passengers, 10) || 0;
      } else {
        extractedDetails.passengers = 0;
      }
      
      return {
        flightNumber: extractedDetails.flightNumber || 'TBA',
        eta: extractedDetails.eta || '12:00',
        airport: extractedDetails.airport || 'DEL',
        aircraft: extractedDetails.aircraft || 'Unknown Aircraft',
        passengers: extractedDetails.passengers
      };
    } catch (error) {
      console.error('ExtractionService error:', error);
      // Fallback extraction block if LLM fails or returns unparseable JSON
      return {
        flightNumber: 'TBA',
        eta: '12:00',
        airport: 'DEL',
        aircraft: 'Unknown Aircraft',
        passengers: 0
      };
    }
  }
}
