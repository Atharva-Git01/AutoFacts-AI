import axios from 'axios';
import 'dotenv/config';

/**
 * ChatGPT 5.0 Go API Client
 * Responsibilities: Script generation, metadata generation
 */
class ChatGPTClient {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1/chat/completions';
    this.model = 'gpt-4o-mini'; // Using GPT-4o mini (fast and cost-effective)

    if (!this.apiKey) {
      throw new Error('OPENAI_API_KEY is required. Please add it to your .env file.');
    }
  }

  /**
   * Generate script for YouTube Short
   * @param {string} topic - The topic/trend to create content about
   * @param {number} factCount - Number of facts to include (1-3)
   * @returns {Promise<Object>} Generated script with facts
   */
  async generateScript(topic, factCount = 2) {
    const prompt = `You are a factual content creator for YouTube Shorts. Generate ${factCount} interesting, verified facts about: "${topic}".

STRICT RULES:
- Each fact must be EXACTLY 12 words or less
- Use only definitive language (no "may", "might", "could", "possibly", "probably")
- No medical, financial, or political advice
- No speculative science or opinions
- Facts must be verifiable and appropriate for general audience
- Focus on: human psychology (non-medical), brain facts (non-diagnostic), space, ancient history (pre-1900), or animals

Return ONLY a JSON object with this structure:
{
  "facts": ["fact 1", "fact 2"],
  "category": "space_facts|brain_facts|psychology|history|animals",
  "hook": "attention-grabbing opening line (max 10 words)"
}`;

    try {
      const response = await axios.post(
        this.baseURL,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a precise, factual content generator. Always respond with valid JSON only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 300,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);

      // Validate facts length
      const validatedFacts = parsed.facts.map(fact => {
        const wordCount = fact.split(' ').length;
        if (wordCount > 12) {
          console.warn(`Fact exceeds 12 words (${wordCount}): ${fact}`);
          return fact.split(' ').slice(0, 12).join(' ');
        }
        return fact;
      });

      return {
        ...parsed,
        facts: validatedFacts,
        topic,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('ChatGPT API Error:', error.response?.data || error.message);
      throw new Error(`Failed to generate script: ${error.message}`);
    }
  }

  /**
   * Generate YouTube metadata (title, description, hashtags)
   * @param {Object} script - The generated script object
   * @returns {Promise<Object>} Metadata for YouTube upload
   */
  async generateMetadata(script) {
    const prompt = `Generate YouTube Shorts metadata for this factual content:

Topic: ${script.topic}
Facts: ${script.facts.join(' | ')}
Category: ${script.category}

REQUIREMENTS:
- Title: Engaging but NOT clickbait, max 60 characters
- Description: Brief context about the facts, 2-3 sentences
- Hashtags: Exactly 5 relevant hashtags (no #shorts, that's automatic)
- All content must be factual and appropriate

Return ONLY a JSON object:
{
  "title": "...",
  "description": "...",
  "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}`;

    try {
      const response = await axios.post(
        this.baseURL,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a YouTube metadata expert. Create engaging, policy-compliant metadata. Always respond with valid JSON only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.6,
          max_tokens: 250,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const content = response.data.choices[0].message.content;
      const metadata = JSON.parse(content);

      return {
        ...metadata,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('ChatGPT Metadata Generation Error:', error.response?.data || error.message);
      throw new Error(`Failed to generate metadata: ${error.message}`);
    }
  }
}

export default ChatGPTClient;
