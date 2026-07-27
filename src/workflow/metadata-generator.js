import fs from 'fs/promises';
import path from 'path';
import LLMCouncil from '../llm/council.js';
import LlamaClient from '../llm/llama-client.js';

/**
 * Metadata Generator Module
 * Generates YouTube metadata and validates through LLM Council
 */
class MetadataGenerator {
    constructor() {
        this.llama = new LlamaClient();
        this.council = new LLMCouncil();
    }

    /**
     * Generate and validate metadata
     * @param {Object} script - Approved script
     * @returns {Promise<Object>} Validated metadata
     */
    async generateMetadata(script) {
        console.log('\n📋 STEP 6: Metadata Generation');
        console.log(`Generating YouTube metadata for: ${script.topic}`);

        let attempt = 0;
        const maxAttempts = parseInt(process.env.MAX_REGENERATION_ATTEMPTS || '2');

        while (attempt <= maxAttempts) {
            try {
                // Generate metadata
                const metadata = await this.llama.generateMetadata(script);

                console.log('\n✅ Metadata generated:');
                console.log(`   Title: ${metadata.title}`);
                console.log(`   Description: ${metadata.description.substring(0, 100)}...`);
                console.log(`   Hashtags: ${metadata.hashtags.join(', ')}`);

                // Validate through LLM Council
                console.log('\n🏛️  Submitting to LLM Council...');
                const councilDecision = await this.council.validateMetadata(metadata, script);

                if (councilDecision.decision === 'APPROVED') {
                    console.log('✅ Metadata APPROVED by LLM Council');

                    // Save approved metadata
                    await this._saveMetadata(metadata, script, councilDecision);

                    return {
                        metadata,
                        councilDecision,
                        attempt: attempt + 1
                    };
                } else {
                    console.log('❌ Metadata REJECTED by LLM Council');
                    console.log(`   Reasons: ${councilDecision.votes.map(v => v.reason).join('; ')}`);

                    attempt++;
                    if (attempt <= maxAttempts) {
                        console.log(`\n🔄 Regenerating (Attempt ${attempt + 1}/${maxAttempts + 1})...`);
                    }
                }
            } catch (error) {
                console.error('❌ Metadata Generation Error:', error.message);
                throw error;
            }
        }

        // Max attempts reached
        console.log('\n⚠️  Max regeneration attempts reached. Flagging for manual review.');
        return {
            status: 'MANUAL_REVIEW_REQUIRED',
            script,
            attempts: maxAttempts + 1
        };
    }

    /**
     * Save approved metadata
     * @private
     */
    async _saveMetadata(metadata, script, councilDecision) {
        try {
            const metadataDir = path.join(process.cwd(), 'output', 'metadata');
            await fs.mkdir(metadataDir, { recursive: true });

            const timestamp = Date.now();
            const filename = `metadata_${timestamp}.json`;
            const filepath = path.join(metadataDir, filename);

            const data = {
                metadata,
                script: {
                    topic: script.topic,
                    category: script.category,
                    facts: script.facts
                },
                councilDecision,
                saved_at: new Date().toISOString()
            };

            await fs.writeFile(filepath, JSON.stringify(data, null, 2));
            console.log(`💾 Metadata saved: ${filename}`);
        } catch (error) {
            console.warn('Failed to save metadata:', error.message);
        }
    }
}

export default MetadataGenerator;
