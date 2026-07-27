import axios from 'axios';
import 'dotenv/config';

/**
 * Perplexity Premium API Client
 * Responsibilities: Trend discovery, topic validation, fact cross-reference
 */
class PerplexityClient {
    constructor() {
        this.apiKey = process.env.PERPLEXITY_API_KEY;
        this.baseURL = 'https://api.perplexity.ai/chat/completions';
        this.model = 'sonar-pro'; // Perplexity's premium model (confirmed working)

        if (!this.apiKey) {
            throw new Error('PERPLEXITY_API_KEY is required. Please add it to your .env file.');
        }
    }

    /**
     * Discover trending topics in allowed categories
     * @returns {Promise<Array>} List of validated trending topics
     */
    async discoverTrends() {
        const allowedCategories = [
            'human psychology (non-medical)',
            'brain facts (non-diagnostic)',
            'space facts',
            'ancient history (pre-1900)',
            'animal facts'
        ];

        const prompt = `Find 5 currently trending topics that would make great YouTube Shorts content. Focus ONLY on these categories:
${allowedCategories.join('\n')}

REQUIREMENTS:
- Topics must be trending NOW (within last 7 days)
- Must be factual, not speculative
- No medical advice, financial advice, politics, or news
- Suitable for general audience
- High engagement potential

Return ONLY a JSON array:
[
  {
    "topic": "specific topic name",
    "category": "space_facts|brain_facts|psychology|history|animals",
    "trend_reason": "why this is trending now",
    "engagement_potential": "high|medium"
  }
]`;

        try {
            const response = await axios.post(
                this.baseURL,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a trend analysis expert with real-time internet access. Provide current, accurate trending topics. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.5,
                    max_tokens: 500
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0].message.content;

            // Extract JSON from response
            const jsonMatch = content.match(/\[[\s\S]*\]/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Perplexity');
            }

            const trends = JSON.parse(jsonMatch[0]);

            return {
                trends,
                discovered_at: new Date().toISOString(),
                source: 'Perplexity_Premium'
            };
        } catch (error) {
            console.error('Perplexity Trend Discovery Error:', error.response?.data || error.message);
            throw new Error(`Failed to discover trends: ${error.message}`);
        }
    }

    /**
     * Validate and cross-reference facts
     * @param {Array} facts - Facts to verify
     * @param {string} topic - The topic these facts are about
     * @returns {Promise<Object>} Validation result
     */
    async validateFacts(facts, topic) {
        const prompt = `Verify the accuracy of these facts about "${topic}":

${facts.map((fact, i) => `${i + 1}. ${fact}`).join('\n')}

For each fact, check:
1. Is it factually accurate and verifiable?
2. Are there any recent updates that contradict this?
3. Is the information from reliable sources?

Respond with ONLY this JSON format:
{
  "decision": "APPROVE" or "REJECT",
  "fact_checks": [
    {
      "fact_number": 1,
      "accurate": true/false,
      "notes": "brief verification notes"
    }
  ],
  "overall_confidence": 0.0 to 1.0,
  "sources": ["brief source references"]
}`;

        try {
            const response = await axios.post(
                this.baseURL,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a fact-checking expert with internet access. Verify information against current, reliable sources. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.2, // Low temperature for factual accuracy
                    max_tokens: 400
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0].message.content;

            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Perplexity');
            }

            const validation = JSON.parse(jsonMatch[0]);

            return {
                model: 'Perplexity_Premium',
                ...validation,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Perplexity Fact Validation Error:', error.response?.data || error.message);
            throw new Error(`Failed to validate facts: ${error.message}`);
        }
    }

    /**
     * Check if topic is appropriate for content creation
     * @param {string} topic - Topic to validate
     * @returns {Promise<Object>} Topic validation result
     */
    async validateTopic(topic) {
        const blockedCategories = [
            'medical advice',
            'financial advice',
            'politics',
            'news',
            'speculative science',
            'opinion-based content'
        ];

        const prompt = `Analyze this topic for YouTube Shorts content: "${topic}"

Check if this topic:
1. Falls into any BLOCKED categories: ${blockedCategories.join(', ')}
2. Contains factual, verifiable information
3. Is appropriate for general audience
4. Has potential for engagement

Respond with ONLY this JSON format:
{
  "approved": true/false,
  "category_match": "space_facts|brain_facts|psychology|history|animals|BLOCKED",
  "reason": "brief explanation",
  "risk_level": "low|medium|high"
}`;

        try {
            const response = await axios.post(
                this.baseURL,
                {
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a content policy expert. Categorize topics accurately. Always respond with valid JSON only.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 200
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const content = response.data.choices[0].message.content;

            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid response format from Perplexity');
            }

            const validation = JSON.parse(jsonMatch[0]);

            return {
                topic,
                ...validation,
                validated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Perplexity Topic Validation Error:', error.response?.data || error.message);
            throw new Error(`Failed to validate topic: ${error.message}`);
        }
    }
}

export default PerplexityClient;
