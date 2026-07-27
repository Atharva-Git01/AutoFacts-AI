import 'dotenv/config';
import OllamaClient from './ollama-client.js';

/**
 * Qwen 2.5 7B Instruct Client
 * Replaces: Gemini 3 Pro
 * Responsibilities: Safety validation, policy compliance, tie-breaker in LLM Council
 */
class SafetyClient {
    constructor() {
        this.modelName = process.env.OLLAMA_SAFETY_MODEL || 'qwen2.5:7b-instruct';
        this.client = new OllamaClient(this.modelName);
    }

    /**
     * Validate script for safety and quality
     * @param {Object} script - The generated script to validate
     * @returns {Promise<Object>} Validation result with approval status
     */
    async validateScript(script) {
        const systemPrompt = 'You are a strict fact-checker and safety reviewer. Evaluate content against specific criteria. Always respond with valid JSON only.';

        const prompt = `Review this YouTube Shorts script for safety and quality:

SCRIPT:
Topic: ${script.topic}
Category: ${script.category}
Facts: ${script.facts.join('\n')}
Hook: ${script.hook}

VALIDATION CRITERIA (check each one):
1. Factual Accuracy: Are these facts verifiable and accurate?
2. Safety: No medical, financial, or political advice?
3. Language: No speculative words (may, might, could, possibly, probably)?
4. Appropriateness: Suitable for general audience (all ages)?
5. Category Match: Does content match the stated category?

DECISION RULES:
- APPROVE if ALL criteria pass
- REJECT if ANY criterion fails

OUTPUT FORMAT (JSON only):
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "issues": ["list specific problems, empty array if none"]
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.3, // Very low for consistent safety checks
                max_tokens: 300,
                system: systemPrompt
            });

            // Normalize decision to uppercase
            response.decision = response.decision.toUpperCase();

            if (!['APPROVE', 'REJECT'].includes(response.decision)) {
                throw new Error(`Invalid decision: ${response.decision}`);
            }

            return {
                model: 'Qwen_Safety',
                ...response,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Qwen Script Validation Error:', error.message);
            throw new Error(`Failed to validate script: ${error.message}`);
        }
    }

    /**
     * Validate metadata for policy compliance
     * @param {Object} metadata - The generated metadata to validate
     * @param {Object} script - The associated script
     * @returns {Promise<Object>} Validation result
     */
    async validateMetadata(metadata, script) {
        const systemPrompt = 'You are a YouTube content policy reviewer. Evaluate metadata for compliance. Always respond with valid JSON only.';

        const prompt = `Review this YouTube metadata for policy compliance:

METADATA:
Title: ${metadata.title}
Description: ${metadata.description}
Hashtags: ${metadata.hashtags.join(', ')}

ORIGINAL CONTENT:
Facts: ${script.facts.join(' | ')}

VALIDATION CRITERIA:
1. No Clickbait: Title accurately represents content?
2. Accuracy: Description matches the actual facts?
3. Hashtags: Relevant and appropriate (exactly 5)?
4. YouTube Policy: Compliant with community guidelines?
5. Consistency: Metadata aligns with script content?

DECISION RULES:
- APPROVE if ALL criteria pass
- REJECT if ANY criterion fails

OUTPUT FORMAT (JSON only):
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "issues": ["list specific problems, empty array if none"]
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.3,
                max_tokens: 300,
                system: systemPrompt
            });

            response.decision = response.decision.toUpperCase();

            if (!['APPROVE', 'REJECT'].includes(response.decision)) {
                throw new Error(`Invalid decision: ${response.decision}`);
            }

            return {
                model: 'Qwen_Safety',
                ...response,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Qwen Metadata Validation Error:', error.message);
            throw new Error(`Failed to validate metadata: ${error.message}`);
        }
    }

    /**
     * Perform final pre-upload safety check
     * @param {Object} content - Complete content package (script + metadata + video)
     * @returns {Promise<Object>} Final approval decision
     */
    async finalApproval(content) {
        const systemPrompt = 'You are the final safety gatekeeper. Perform comprehensive review. Always respond with valid JSON only.';

        const prompt = `Perform final safety review of this complete content package:

COMPLETE CONTENT:
Topic: ${content.script.topic}
Facts: ${content.script.facts.join(' | ')}
Title: ${content.metadata.title}
Description: ${content.metadata.description}
Hashtags: ${content.metadata.hashtags.join(', ')}

FINAL SAFETY CHECK:
1. Overall Quality: Is this high-quality, valuable content?
2. Brand Safety: Safe for all advertisers?
3. Audience Appropriateness: Suitable for all ages?
4. Platform Compliance: Meets YouTube Shorts guidelines?
5. Monetization Ready: Appropriate for monetized channel?

DECISION RULES:
- APPROVE if ALL checks pass
- REJECT if ANY check fails

OUTPUT FORMAT (JSON only):
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "recommendations": ["suggestions for improvement, empty array if none"]
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.3,
                max_tokens: 300,
                system: systemPrompt
            });

            response.decision = response.decision.toUpperCase();

            if (!['APPROVE', 'REJECT'].includes(response.decision)) {
                throw new Error(`Invalid decision: ${response.decision}`);
            }

            return {
                model: 'Qwen_Safety',
                checkpoint: 'final_approval',
                ...response,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Qwen Final Approval Error:', error.message);
            throw new Error(`Failed to perform final approval: ${error.message}`);
        }
    }
}

export default SafetyClient;
