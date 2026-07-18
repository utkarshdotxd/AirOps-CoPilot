const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 10000);
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3:14b';

export class OllamaService {
  /**
   * Sends a prompt with messages to Ollama
   * @param {Array<{role: string, content: string}>} messages 
   * @param {boolean} jsonMode - whether to enforce json output
   */
  static async chat(messages, jsonMode = false) {
    const url = `${OLLAMA_HOST}/api/chat`;
    const payload = {
      model: OLLAMA_MODEL,
      messages,
      stream: false
    };

    if (jsonMode) {
      payload.format = 'json';
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(OLLAMA_TIMEOUT_MS)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      return data.message.content;
    } catch (error) {
      const message = error.name === 'TimeoutError'
        ? `Ollama response exceeded ${OLLAMA_TIMEOUT_MS / 1000} seconds.`
        : error.message;
      console.error('Ollama connection failed:', message);
      throw error;
    }
  }
}
