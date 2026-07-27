import 'dotenv/config';
import OllamaClient from './ollama-client.js';

/**
 * Phi-3 Mini Client
 * New Component: Router/Guard Agent
 * Responsibilities: Pre-filtering, category validation, word blacklist detection
 */
class RouterClient {
    constructor() {
        this.modelName = process.env.OLLAMA_ROUTER_MODEL || 'phi3:mini';
        this.client = new OllamaClient(this.modelName);

        // Load configuration
        this.blockedCategories = (process.env.BLOCKED_CATEGORIES || 'medical_advice,financial_advice,political_content').split(',');
        this.bannedWords = (process.env.BANNED_WORDS || 'may,might,could,possibly,probably,perhaps,allegedly').split(',');
    }

    /**
     * Pre-filter topic before sending to main models
     * @param {string} topic - Topic to evaluate
     * @returns {Promise<Object>} Routing decision
     */
    async validateTopic(topic) {
        const systemPrompt = 'You are a fast content router. Quickly classify topics and detect policy violations. Always respond with valid JSON only.';

        const prompt = `Quickly evaluate this topic for content creation:

TOPIC: "${topic}"

BLOCKED CATEGORIES (auto-reject):
${this.blockedCategories.map(c => `- ${c}`).join('\n')}

ALLOWED CATEGORIES:
- space_facts
- brain_facts (non-medical)
- psychology (non-medical)
- history (pre-1900)
- animals

QUICK CHECKS:
1. Does topic fall into blocked categories?
2. Is topic appropriate for general audience?
3. Can it yield factual (not speculative) content?

DECISION RULES:
- REJECT if blocked category or inappropriate
- APPROVE if fits allowed categories

EXAMPLE OUTPUT (copy this exact format):
{
  "approved": true,
  "reason": "Fits into space_facts category",
  "category": "space_facts",
  "confidence": 0.95
}

IMPORTANT: Return ONLY valid JSON in the exact format shown above. No markdown, no extra text.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.2, // Very low for consistent routing
                max_tokens: 150,
                system: systemPrompt
            });

            return {
                model: 'Phi_Router',
                topic,
                ...response,
                routed_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Router Validation Error:', error.message);
            throw new Error(`Failed to route topic: ${error.message}`);
        }
    }

    /**
     * Detect banned words in text
     * @param {string} text - Text to check
     * @returns {Object} Detection result
     */
    detectBannedWords(text) {
        const lowerText = text.toLowerCase();
        const foundWords = [];

        for (const word of this.bannedWords) {
            const trimmedWord = word.trim();
            // Use word boundary regex to avoid false positives
            const regex = new RegExp(`\\b${trimmedWord}\\b`, 'i');
            if (regex.test(lowerText)) {
                foundWords.push(trimmedWord);
            }
        }

        return {
            hasBannedWords: foundWords.length > 0,
            bannedWords: foundWords,
            message: foundWords.length > 0
                ? `Found banned speculative words: ${foundWords.join(', ')}`
                : 'No banned words detected'
        };
    }

    /**
     * Validate script for banned words
     * @param {Object} script - Script to check
     * @returns {Object} Validation result
     */
    validateScript(script) {
        const factsText = script.facts.join(' ');
        const hookText = script.hook || '';
        const fullText = `${factsText} ${hookText}`;

        const result = this.detectBannedWords(fullText);

        return {
            model: 'Phi_Router',
            approved: !result.hasBannedWords,
            reason: result.message,
            bannedWords: result.bannedWords,
            validated_at: new Date().toISOString()
        };
    }

    /**
     * Route request to appropriate model
     * @param {string} taskType - Type of task (script|metadata|validation)
     * @param {string} category - Content category
     * @returns {string} Recommended model
     */
    routeRequest(taskType, category) {
        // Simple routing logic (can be enhanced later)
        const routes = {
            script: 'llama',
            metadata: 'llama',
            validation: 'qwen',
            fact_check: 'deepseek'
        };

        return routes[taskType] || 'llama';
    }
}

export default RouterClient;
