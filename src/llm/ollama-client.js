import axios from 'axios';
import 'dotenv/config';

/**
 * Base Ollama Client
 * Provides common interface for all local Ollama models
 */
class OllamaClient {
    constructor(modelName) {
        this.baseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
        this.modelName = modelName;
        this.apiEndpoint = `${this.baseURL}/api/generate`;
        this.chatEndpoint = `${this.baseURL}/api/chat`;
    }

    /**
     * Check if Ollama server is running
     * @returns {Promise<boolean>}
     */
    async isServerRunning() {
        try {
            const response = await axios.get(`${this.baseURL}/api/tags`, { timeout: 3000 });
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if specific model is available
     * @returns {Promise<boolean>}
     */
    async isModelAvailable() {
        try {
            const response = await axios.get(`${this.baseURL}/api/tags`);
            const models = response.data.models || [];
            return models.some(m => m.name === this.modelName || m.name.startsWith(this.modelName));
        } catch (error) {
            console.error(`Failed to check model availability: ${error.message}`);
            return false;
        }
    }

    /**
     * Generate completion using Ollama model
     * @param {string} prompt - The prompt to send
     * @param {Object} options - Additional options (temperature, max_tokens, etc.)
     * @returns {Promise<string>} Generated text
     */
    async generate(prompt, options = {}) {
        const {
            temperature = 0.7,
            max_tokens = 500,
            system = null,
            stream = false
        } = options;

        try {
            const payload = {
                model: this.modelName,
                prompt: prompt,
                stream: stream,
                options: {
                    temperature: temperature,
                    num_predict: max_tokens
                }
            };

            if (system) {
                payload.system = system;
            }

            const response = await axios.post(this.apiEndpoint, payload, {
                timeout: 180000, // 180 second timeout (3 minutes for local models)
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return response.data.response;
        } catch (error) {
            if (error.code === 'ECONNREFUSED') {
                throw new Error('Ollama server is not running. Please start Ollama first.');
            }
            console.error('Ollama Generation Error:', error.response?.data || error.message);
            throw new Error(`Failed to generate response: ${error.message}`);
        }
    }

    /**
     * Chat completion (for multi-turn conversations)
     * @param {Array} messages - Array of {role, content} objects
     * @param {Object} options - Additional options
     * @returns {Promise<string>} Generated response
     */
    async chat(messages, options = {}) {
        const {
            temperature = 0.7,
            max_tokens = 500,
            stream = false
        } = options;

        try {
            const payload = {
                model: this.modelName,
                messages: messages,
                stream: stream,
                options: {
                    temperature: temperature,
                    num_predict: max_tokens
                }
            };

            const response = await axios.post(this.chatEndpoint, payload, {
                timeout: 180000, // 180 second timeout (3 minutes for local models)
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return response.data.message.content;
        } catch (error) {
            if (error.code === 'ECONNREFUSED') {
                throw new Error('Ollama server is not running. Please start Ollama first.');
            }
            console.error('Ollama Chat Error:', error.response?.data || error.message);
            throw new Error(`Failed to generate chat response: ${error.message}`);
        }
    }

    /**
     * Generate with JSON output format enforcement
     * @param {string} prompt - The prompt
     * @param {Object} options - Additional options
     * @returns {Promise<Object>} Parsed JSON response
     */
    async generateJSON(prompt, options = {}) {
        const enhancedPrompt = `${prompt}\n\nIMPORTANT: Respond with ONLY valid JSON. No markdown, no explanations, just the JSON object.`;

        const response = await this.generate(enhancedPrompt, options);

        // Clean up response - remove markdown code blocks if present
        let cleanedResponse = response.trim();

        // Remove markdown code blocks (```json ... ``` or ``` ... ```)
        cleanedResponse = cleanedResponse.replace(/^```(?:json)?\s*/gm, '');
        cleanedResponse = cleanedResponse.replace(/```\s*$/gm, '');
        cleanedResponse = cleanedResponse.trim();

        // Extract JSON from response (handles cases where model adds text before/after)
        // Use a more robust regex that handles nested structures
        let jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);

        // If first attempt fails, try to find the last complete JSON object
        if (!jsonMatch || !this._isValidJSONStructure(jsonMatch[0])) {
            // Try to extract up to the last closing brace
            const lastBrace = cleanedResponse.lastIndexOf('}');
            if (lastBrace !== -1) {
                const firstBrace = cleanedResponse.indexOf('{');
                if (firstBrace !== -1 && firstBrace < lastBrace) {
                    jsonMatch = [cleanedResponse.substring(firstBrace, lastBrace + 1)];
                }
            }
        }
        if (!jsonMatch) {
            console.error('Failed to extract JSON from response:', response);
            throw new Error('Model did not return valid JSON format');
        }

        let jsonString = jsonMatch[0];

        // Fix common JSON issues from models
        // 1. Fix unquoted property names (e.g., confidence: -> "confidence":)
        jsonString = jsonString.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

        // 2. Remove trailing commas before closing braces/brackets
        jsonString = jsonString.replace(/,\s*([}\]])/g, '$1');

        // 3. Fix common typos in property names
        jsonString = jsonString.replace(/"curdence"/g, '"confidence"');
        jsonString = jsonString.replace(/"confidance"/g, '"confidence"');

        try {
            return JSON.parse(jsonString);
        } catch (error) {
            console.error('Failed to parse JSON:', jsonMatch[0]);
            console.error('Original response:', response);
            throw new Error(`Invalid JSON response: ${error.message}`);
        }
    }

    /**
     * Check if JSON string has balanced braces and brackets
     * @private
     */
    _isValidJSONStructure(jsonString) {
        let braceCount = 0;
        let bracketCount = 0;
        let inString = false;
        let escapeNext = false;

        for (let i = 0; i < jsonString.length; i++) {
            const char = jsonString[i];

            if (escapeNext) {
                escapeNext = false;
                continue;
            }

            if (char === '\\') {
                escapeNext = true;
                continue;
            }

            if (char === '"') {
                inString = !inString;
                continue;
            }

            if (!inString) {
                if (char === '{') braceCount++;
                if (char === '}') braceCount--;
                if (char === '[') bracketCount++;
                if (char === ']') bracketCount--;
            }
        }

        return braceCount === 0 && bracketCount === 0;
    }

    /**
     * Health check for the model
     * @returns {Promise<Object>} Health status and response time
     */
    async healthCheck() {
        const startTime = Date.now();

        try {
            const serverRunning = await this.isServerRunning();
            if (!serverRunning) {
                return {
                    status: 'error',
                    message: 'Ollama server not running',
                    responseTime: null
                };
            }

            const modelAvailable = await this.isModelAvailable();
            if (!modelAvailable) {
                return {
                    status: 'error',
                    message: `Model ${this.modelName} not found`,
                    responseTime: null
                };
            }

            // Test generation
            await this.generate('Say "OK"', { max_tokens: 10 });

            const responseTime = Date.now() - startTime;

            return {
                status: 'healthy',
                message: 'Model is ready',
                responseTime: `${responseTime}ms`,
                model: this.modelName
            };
        } catch (error) {
            return {
                status: 'error',
                message: error.message,
                responseTime: null
            };
        }
    }
}

export default OllamaClient;
