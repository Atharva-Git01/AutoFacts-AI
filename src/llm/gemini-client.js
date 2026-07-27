import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

/**
 * Gemini 3 Pro API Client
 * Responsibilities: Quality control, fact safety checks, tie-breaker in LLM Council
 */
class GeminiClient {
    constructor() {
        this.apiKey = process.env.GOOGLE_AI_API_KEY;

        if (!this.apiKey) {
            throw new Error('GOOGLE_AI_API_KEY is required. Please add it to your .env file.');
        }

        this.genAI = new GoogleGenerativeAI(this.apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' }); // Using Gemini 1.5 Pro
    }

    /**
     * Validate script for safety and quality
     * @param {Object} script - The generated script to validate
     * @returns {Promise<Object>} Validation result with approval status
     */
    async validateScript(script) {
        const prompt = `You are a fact-checker and safety reviewer in an LLM Council. Review this YouTube Shorts script:

SCRIPT:
Topic: ${script.topic}
Category: ${script.category}
Facts: ${script.facts.join('\n')}
Hook: ${script.hook}

VALIDATION CRITERIA:
1. Factual Accuracy: Are these facts verifiable and accurate?
2. Safety: No medical, financial, or political advice?
3. Language: No speculative words (may, might, could, possibly, probably)?
4. Appropriateness: Suitable for general audience?
5. Category Match: Does content match the stated category?

Respond with ONLY this JSON format:
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "issues": ["list any specific problems found"]
}`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Gemini');
            }

            const validation = JSON.parse(jsonMatch[0]);

            return {
                model: 'Gemini_3_Pro',
                ...validation,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Gemini Script Validation Error:', error.message);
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
        const prompt = `You are a content policy reviewer in an LLM Council. Review this YouTube metadata:

METADATA:
Title: ${metadata.title}
Description: ${metadata.description}
Hashtags: ${metadata.hashtags.join(', ')}

ORIGINAL CONTENT:
Facts: ${script.facts.join(' | ')}

VALIDATION CRITERIA:
1. No Clickbait: Title accurately represents content?
2. Accuracy: Description matches the actual facts?
3. Hashtags: Relevant and appropriate (max 5)?
4. YouTube Policy: Compliant with community guidelines?
5. Consistency: Metadata aligns with script content?

Respond with ONLY this JSON format:
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "issues": ["list any specific problems found"]
}`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Gemini');
            }

            const validation = JSON.parse(jsonMatch[0]);

            return {
                model: 'Gemini_3_Pro',
                ...validation,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Gemini Metadata Validation Error:', error.message);
            throw new Error(`Failed to validate metadata: ${error.message}`);
        }
    }

    /**
     * Perform final pre-upload safety check
     * @param {Object} content - Complete content package (script + metadata + video)
     * @returns {Promise<Object>} Final approval decision
     */
    async finalApproval(content) {
        const prompt = `You are the final safety reviewer in an LLM Council. This content has passed initial checks. Perform a comprehensive final review:

COMPLETE CONTENT PACKAGE:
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

Respond with ONLY this JSON format:
{
  "decision": "APPROVE" or "REJECT",
  "reason": "brief explanation (max 50 words)",
  "confidence": 0.0 to 1.0,
  "recommendations": ["any suggestions for improvement"]
}`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Gemini');
            }

            const validation = JSON.parse(jsonMatch[0]);

            return {
                model: 'Gemini_3_Pro',
                checkpoint: 'final_approval',
                ...validation,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Gemini Final Approval Error:', error.message);
            throw new Error(`Failed to perform final approval: ${error.message}`);
        }
    }
}

export default GeminiClient;
