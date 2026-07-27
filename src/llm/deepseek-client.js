import 'dotenv/config';
import OllamaClient from './ollama-client.js';

/**
 * DeepSeek R1 7B Client
 * Replaces: Perplexity Premium
 * Responsibilities: Fact cross-checking, validation (without live web search)
 */
class DeepSeekClient {
    constructor() {
        this.modelName = process.env.OLLAMA_FACT_MODEL || 'deepseek-r1:7b';
        this.client = new OllamaClient(this.modelName);
    }

    /**
     * Validate topic appropriateness
     * @param {string} topic - Topic to validate
     * @returns {Promise<Object>} Validation result
     */
    async validateTopic(topic) {
        const systemPrompt = 'You are a fact validation expert. Assess topic appropriateness and factual potential. Always respond with valid JSON only.';

        const prompt = `Evaluate this topic for a factual YouTube Short:

TOPIC: "${topic}"

EVALUATION CRITERIA:
1. Factual Potential: Can this topic yield verifiable facts?
2. Appropriateness: Is it suitable for general audience?
3. Category Fit: Does it fit: space_facts, brain_facts, psychology, history, or animals?
4. Safety: No medical advice, financial advice, or political content?
5. Interest Level: Is it engaging for viewers?

DECISION RULES:
- APPROVE if topic is factual, appropriate, and interesting
- REJECT if topic is speculative, inappropriate, or unsuitable

OUTPUT FORMAT (JSON only):
{
  "approved": true or false,
  "reason": "brief explanation (max 50 words)",
  "suggested_category": "space_facts|brain_facts|psychology|history|animals|none",
  "confidence": 0.0 to 1.0
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.4,
                max_tokens: 200,
                system: systemPrompt
            });

            return {
                model: 'DeepSeek_Fact_Checker',
                topic,
                ...response,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('DeepSeek Topic Validation Error:', error.message);
            throw new Error(`Failed to validate topic: ${error.message}`);
        }
    }

    /**
     * Cross-check facts for accuracy and consistency
     * @param {Object} script - Script with facts to validate
     * @returns {Promise<Object>} Fact validation result
     */
    async validateFacts(script) {
        const systemPrompt = 'You are a fact-checking expert with strong reasoning capabilities. Validate factual claims rigorously. Always respond with valid JSON only.';

        const prompt = `Cross-check these facts for accuracy:

TOPIC: ${script.topic}
CATEGORY: ${script.category}

FACTS TO VALIDATE:
${script.facts.map((fact, i) => `${i + 1}. ${fact}`).join('\n')}

VALIDATION PROCESS:
1. Check each fact for accuracy based on known information
2. Identify any speculative or unverifiable claims
3. Ensure facts are appropriate for the category
4. Verify no misleading or exaggerated statements

DECISION RULES:
- APPROVE if ALL facts are accurate and verifiable
- REJECT if ANY fact is questionable, speculative, or misleading

OUTPUT FORMAT (JSON only):
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "fact_issues": ["list any problematic facts by number, empty array if none"]
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.3, // Low for strict fact-checking
                max_tokens: 300,
                system: systemPrompt
            });

            response.decision = response.decision.toUpperCase();

            if (!['APPROVE', 'REJECT'].includes(response.decision)) {
                throw new Error(`Invalid decision: ${response.decision}`);
            }

            return {
                model: 'DeepSeek_Fact_Checker',
                ...response,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('DeepSeek Fact Validation Error:', error.message);
            throw new Error(`Failed to validate facts: ${error.message}`);
        }
    }

    /**
     * Validate script in council context
     * @param {Object} script - Script to validate
     * @returns {Promise<Object>} Council-style validation
     */
    async validateScript(script) {
        // Use fact validation for council voting
        return this.validateFacts(script);
    }
}

export default DeepSeekClient;
