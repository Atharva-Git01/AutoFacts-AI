import fs from 'fs/promises';
import path from 'path';
import LLMCouncil from '../llm/council.js';
import LlamaClient from '../llm/llama-client.js';

/**
 * Script Generator Module
 * Generates fact-based scripts and validates through LLM Council
 */
class ScriptGenerator {
    constructor() {
        this.llama = new LlamaClient();
        this.council = new LLMCouncil();
        this.minFacts = parseInt(process.env.MIN_FACTS_PER_VIDEO || '1');
        this.maxFacts = parseInt(process.env.MAX_FACTS_PER_VIDEO || '3');
    }

    /**
     * Generate and validate script
     * @param {Object} topic - Topic object from trend discovery
     * @returns {Promise<Object>} Validated script
     */
    async generateScript(topic) {
        console.log('\n📝 STEP 3: Script Generation');
        console.log(`Topic: ${topic.topic}`);
        console.log(`Category: ${topic.category}`);

        // Determine number of facts (randomize between min and max)
        const factCount = Math.floor(
            Math.random() * (this.maxFacts - this.minFacts + 1)
        ) + this.minFacts;

        console.log(`Generating ${factCount} facts...`);

        let attempt = 0;
        const maxAttempts = parseInt(process.env.MAX_REGENERATION_ATTEMPTS || '2');

        while (attempt <= maxAttempts) {
            try {
                // Generate script
                const script = await this.llama.generateScript(topic.topic, factCount);

                console.log('\n✅ Script generated:');
                script.facts.forEach((fact, i) => {
                    const wordCount = fact.split(' ').length;
                    console.log(`   ${i + 1}. ${fact} (${wordCount} words)`);
                });
                console.log(`   Hook: "${script.hook}"`);

                // Validate through LLM Council
                console.log('\n🏛️  Submitting to LLM Council...');
                const councilDecision = await this.council.validateScript(script);

                if (councilDecision.decision === 'APPROVED') {
                    console.log('✅ Script APPROVED by LLM Council');

                    // Save approved script
                    await this._saveScript(script, councilDecision);

                    return {
                        script,
                        councilDecision,
                        attempt: attempt + 1
                    };
                } else {
                    console.log('❌ Script REJECTED by LLM Council');
                    console.log(`   Reasons: ${councilDecision.votes.map(v => v.reason).join('; ')}`);

                    attempt++;
                    if (attempt <= maxAttempts) {
                        console.log(`\n🔄 Regenerating (Attempt ${attempt + 1}/${maxAttempts + 1})...`);
                    }
                }
            } catch (error) {
                console.error('❌ Script Generation Error:', error.message);
                throw error;
            }
        }

        // Max attempts reached
        console.log('\n⚠️  Max regeneration attempts reached. Flagging for manual review.');
        return {
            status: 'MANUAL_REVIEW_REQUIRED',
            topic,
            attempts: maxAttempts + 1
        };
    }

    /**
     * Save approved script
     * @private
     */
    async _saveScript(script, councilDecision) {
        try {
            const scriptsDir = path.join(process.cwd(), 'output', 'scripts');
            await fs.mkdir(scriptsDir, { recursive: true });

            const timestamp = Date.now();
            const filename = `script_${timestamp}.json`;
            const filepath = path.join(scriptsDir, filename);

            const data = {
                script,
                councilDecision,
                saved_at: new Date().toISOString()
            };

            await fs.writeFile(filepath, JSON.stringify(data, null, 2));
            console.log(`💾 Script saved: ${filename}`);
        } catch (error) {
            console.warn('Failed to save script:', error.message);
        }
    }
}

export default ScriptGenerator;
