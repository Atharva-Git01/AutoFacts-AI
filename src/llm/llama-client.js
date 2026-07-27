import 'dotenv/config';
import OllamaClient from './ollama-client.js';

/**
 * LLaMA 3.1 8B Instruct Client
 * Replaces: ChatGPT 5.0 Go
 * Responsibilities: Script generation, metadata generation
 */
class LlamaClient {
    constructor() {
        this.modelName = process.env.OLLAMA_SCRIPT_MODEL || 'llama3:8b';
        this.client = new OllamaClient(this.modelName);
    }

    /**
     * Generate script for YouTube Short
     * @param {string} topic - The topic/trend to create content about
     * @param {number} factCount - Number of facts to include (1-3)
     * @returns {Promise<Object>} Generated script with facts
     */
    async generateScript(topic, factCount = 2) {
        const systemPrompt = 'You are a precise, factual content generator for YouTube Shorts. You MUST follow all constraints exactly. Always respond with valid JSON only.';

        const prompt = `Generate EXACTLY ${factCount} interesting, verified facts about: "${topic}".

STRICT RULES (YOU MUST FOLLOW THESE):
1. Each fact MUST be EXACTLY 12 words or less (count carefully!)
2. Use ONLY definitive language - NEVER use: "may", "might", "could", "possibly", "probably", "perhaps"
3. NO medical advice, financial advice, or political opinions
4. NO speculative science or unverified claims
5. Facts MUST be verifiable and appropriate for general audience
6. Focus on: human psychology (non-medical), brain facts (non-diagnostic), space, ancient history (pre-1900), or animals

OUTPUT FORMAT (JSON only):
{
  "facts": ["fact 1 (≤12 words)", "fact 2 (≤12 words)"],
  "category": "space_facts|brain_facts|psychology|history|animals",
  "hook": "attention-grabbing opening line (max 10 words)"
}

IMPORTANT: Return ONLY the JSON object, nothing else.`;

        try {
            const response = await this.client.generateJSON(prompt, {
                temperature: 0.6, // Lower for more consistency
                max_tokens: 300,
                system: systemPrompt
            });

            // Validate and enforce 12-word limit
            const validatedFacts = response.facts.map(fact => {
                const wordCount = fact.split(' ').filter(w => w.length > 0).length;
                if (wordCount > 12) {
                    console.warn(`⚠️  Fact exceeds 12 words (${wordCount}): "${fact}"`);
                    console.warn(`   Truncating to 12 words...`);
                    return fact.split(' ').slice(0, 12).join(' ');
                }
                return fact;
            });

            // Check for banned words
            const bannedWords = (process.env.BANNED_WORDS || 'may,might,could,possibly,probably,perhaps').split(',');
            const factsText = validatedFacts.join(' ').toLowerCase();

            for (const word of bannedWords) {
                if (factsText.includes(word.trim())) {
                    throw new Error(`Script contains banned speculative word: "${word}"`);
                }
            }

            return {
                ...response,
                facts: validatedFacts,
                topic,
                model: this.modelName,
                generated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('LLaMA Script Generation Error:', error.message);
            throw new Error(`Failed to generate script: ${error.message}`);
        }
    }

    /**
     * Generate YouTube metadata (title, description, hashtags)
     * @param {Object} script - The generated script object
     * @returns {Promise<Object>} Metadata for YouTube upload
     */
    async generateMetadata(script) {
        try {
            // Use chat format for better JSON generation
            const messages = [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that outputs ONLY valid JSON. Never use markdown code blocks.'
                },
                {
                    role: 'user',
                    content: `Generate YouTube metadata for: ${script.topic}

Facts: ${script.facts.join('. ')}

Output format:
{"title":"...","description":"...","hashtags":["...","...","...","...","..."]}`
                }
            ];

            const response = await this.client.chat(messages, {
                temperature: 0.2,
                max_tokens: 300
            });

            // Try to parse the response
            let metadata;
            try {
                // Clean the response
                let cleaned = response.trim();

                // Remove any markdown
                cleaned = cleaned.replace(/```json\s*/g, '');
                cleaned = cleaned.replace(/```\s*/g, '');

                // Find JSON object
                const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
                if (!jsonMatch) {
                    throw new Error('No JSON found in response');
                }

                metadata = JSON.parse(jsonMatch[0]);
            } catch (parseError) {
                console.warn('⚠️  JSON parsing failed, using fallback metadata');
                // Fallback metadata
                metadata = {
                    title: `${script.topic.substring(0, 50)}...`,
                    description: `Learn about ${script.topic}. ${script.facts[0] || 'Fascinating facts await!'}`,
                    hashtags: ['facts', 'shorts', 'educational', script.category || 'science', 'viral']
                };
            }

            // Validate and fix
            if (!metadata.title) {
                metadata.title = `${script.topic.substring(0, 50)}...`;
            }
            if (metadata.title.length > 60) {
                metadata.title = metadata.title.substring(0, 57) + '...';
            }

            if (!metadata.description) {
                metadata.description = `Learn about ${script.topic}. ${script.facts[0]}`;
            }

            if (!Array.isArray(metadata.hashtags) || metadata.hashtags.length === 0) {
                metadata.hashtags = ['facts', 'shorts', 'educational', script.category || 'science', 'viral'];
            } else if (metadata.hashtags.length < 5) {
                const defaults = ['facts', 'shorts', 'educational', 'viral', 'trending'];
                while (metadata.hashtags.length < 5 && defaults.length > 0) {
                    const next = defaults.shift();
                    if (!metadata.hashtags.includes(next)) {
                        metadata.hashtags.push(next);
                    }
                }
            } else if (metadata.hashtags.length > 5) {
                metadata.hashtags = metadata.hashtags.slice(0, 5);
            }

            return {
                ...metadata,
                model: this.modelName,
                generated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('LLaMA Metadata Generation Error:', error.message);

            // Return fallback metadata instead of throwing
            console.warn('⚠️  Using fallback metadata due to error');
            return {
                title: `${script.topic.substring(0, 50)}...`,
                description: `Learn about ${script.topic}. ${script.facts[0] || 'Fascinating facts!'}`,
                hashtags: ['facts', 'shorts', 'educational', script.category || 'science', 'viral'],
                model: this.modelName,
                generated_at: new Date().toISOString(),
                fallback: true
            };
        }
    }
}

export default LlamaClient;
