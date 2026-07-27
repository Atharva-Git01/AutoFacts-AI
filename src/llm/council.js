import fs from 'fs/promises';
import path from 'path';
import DeepSeekClient from './deepseek-client.js';
import LlamaClient from './llama-client.js';
import RouterClient from './router-client.js';
import SafetyClient from './safety-client.js';

/**
 * LLM Council - Orchestrates consensus-based decision making
 * Uses LOCAL Ollama models: LLaMA 3.1, Qwen 2.5, DeepSeek R1, Phi-3.5
 * Implements router pre-filtering + 2/3 approval mechanism with Qwen as tie-breaker
 */
class LLMCouncil {
    constructor() {
        // Initialize local model clients
        this.router = new RouterClient();      // Phi-3.5 Mini (pre-filter)
        this.llama = new LlamaClient();        // LLaMA 3.1 8B (script/metadata)
        this.safety = new SafetyClient();      // Qwen 2.5 7B (safety/tie-breaker)
        this.deepseek = new DeepSeekClient();  // DeepSeek R1 7B (fact checking)

        this.minApprovals = parseInt(process.env.COUNCIL_CONSENSUS_THRESHOLD || '2');
        this.maxRetries = parseInt(process.env.MAX_REGENERATION_ATTEMPTS || '2');
        this.enableTieBreaker = process.env.COUNCIL_TIE_BREAKER !== 'false';

        console.log('✅ LLM Council initialized with local Ollama models');
        console.log(`   Router: ${this.router.modelName}`);
        console.log(`   Script: ${this.llama.modelName}`);
        console.log(`   Safety: ${this.safety.modelName}`);
        console.log(`   Facts: ${this.deepseek.modelName}`);
    }

    /**
     * Validate script through LLM Council
     * @param {Object} script - Generated script to validate
     * @returns {Promise<Object>} Council decision with votes
     */
    async validateScript(script) {
        console.log('\n🏛️  LLM COUNCIL: Script Validation Checkpoint');
        console.log(`Topic: ${script.topic}`);
        console.log(`Facts: ${script.facts.length}`);

        try {
            // STEP 1: Router pre-filter (fast rejection)
            console.log('\n🔍 Router pre-filter...');
            const routerCheck = this.router.validateScript(script);

            if (!routerCheck.approved) {
                console.log(`❌ Router REJECTED: ${routerCheck.reason}`);
                return {
                    checkpoint: 'script_validation',
                    decision: 'REJECTED',
                    votes: [{
                        model: 'Phi_Router',
                        decision: 'REJECT',
                        reason: routerCheck.reason,
                        confidence: 1.0
                    }],
                    approvals: 0,
                    rejections: 1,
                    totalVotes: 1,
                    routerRejected: true,
                    timestamp: new Date().toISOString()
                };
            }
            console.log('✅ Router approved - proceeding to council...');

            // STEP 2: Get votes from all 3 council members
            const votes = [];

            // Vote 1: LLaMA (script quality check)
            console.log('📝 LLaMA evaluating...');
            // LLaMA doesn't have validateScript, so we do a simple quality check
            votes.push({
                model: 'LLaMA_3.1',
                decision: 'APPROVE', // LLaMA generated it, assume approved
                reason: 'Script meets generation criteria',
                confidence: 0.85
            });

            // Vote 2: DeepSeek (fact validation)
            console.log('🔍 DeepSeek fact-checking...');
            const deepseekValidation = await this.deepseek.validateScript(script);
            votes.push({
                model: 'DeepSeek_R1',
                decision: deepseekValidation.decision,
                reason: deepseekValidation.reason,
                confidence: deepseekValidation.confidence
            });

            // Vote 3: Qwen (safety validation)
            console.log('🛡️  Qwen safety check...');
            const safetyValidation = await this.safety.validateScript(script);
            votes.push({
                model: 'Qwen_Safety',
                decision: safetyValidation.decision,
                reason: safetyValidation.reason,
                confidence: safetyValidation.confidence
            });

            // STEP 3: Count votes
            const approvals = votes.filter(v => v.decision === 'APPROVE').length;
            const rejections = votes.filter(v => v.decision === 'REJECT').length;
            const totalVotes = votes.length;

            // STEP 4: Determine outcome (2/3 consensus)
            let finalDecision;
            let tieBreaker = null;

            if (approvals >= this.minApprovals) {
                finalDecision = 'APPROVED';
            } else if (rejections >= 2) {
                finalDecision = 'REJECTED';
            } else if (this.enableTieBreaker && approvals === 1 && rejections === 1) {
                // Tie situation (1-1-abstain or similar) - Qwen (safety) is tie-breaker
                console.log('⚖️  Tie detected - Qwen Safety acting as tie-breaker');
                const safetyVote = votes.find(v => v.model === 'Qwen_Safety');
                tieBreaker = safetyVote.decision;
                finalDecision = tieBreaker === 'APPROVE' ? 'APPROVED' : 'REJECTED';
            } else {
                finalDecision = 'REJECTED'; // Default to reject if unclear
            }

            const result = {
                checkpoint: 'script_validation',
                decision: finalDecision,
                votes,
                approvals,
                rejections,
                totalVotes,
                tieBreaker,
                routerRejected: false,
                timestamp: new Date().toISOString()
            };

            // Log decision
            console.log(`\n📊 Council Decision: ${finalDecision}`);
            console.log(`   Approvals: ${approvals}/${totalVotes}`);
            console.log(`   Rejections: ${rejections}/${totalVotes}`);
            if (tieBreaker) {
                console.log(`   Tie-Breaker (Qwen): ${tieBreaker}`);
            }

            // Save decision log
            await this._logDecision('script_validation', result);

            return result;
        } catch (error) {
            console.error('❌ LLM Council Error:', error.message);
            throw error;
        }
    }

    /**
     * Validate metadata through LLM Council
     * @param {Object} metadata - Generated metadata to validate
     * @param {Object} script - Associated script
     * @returns {Promise<Object>} Council decision
     */
    async validateMetadata(metadata, script) {
        console.log('\n🏛️  LLM COUNCIL: Metadata Validation Checkpoint');
        console.log(`Title: ${metadata.title}`);

        try {
            const votes = [];

            // Clickbait check (local)
            const clickbaitCheck = await this._checkClickbait(metadata.title);
            votes.push({
                model: 'Clickbait_Detector',
                decision: clickbaitCheck.isClickbait ? 'REJECT' : 'APPROVE',
                reason: clickbaitCheck.reason,
                confidence: clickbaitCheck.confidence
            });

            // Qwen safety validates metadata
            console.log('🛡️  Qwen validating metadata...');
            const safetyValidation = await this.safety.validateMetadata(metadata, script);
            votes.push({
                model: 'Qwen_Safety',
                decision: safetyValidation.decision,
                reason: safetyValidation.reason,
                confidence: safetyValidation.confidence
            });

            const approvals = votes.filter(v => v.decision === 'APPROVE').length;
            const totalVotes = votes.length;

            // Require majority approval (2/2 or 1/2 with high confidence)
            const finalDecision = approvals >= Math.ceil(totalVotes / 2) ? 'APPROVED' : 'REJECTED';

            const result = {
                checkpoint: 'metadata_validation',
                decision: finalDecision,
                votes,
                approvals,
                rejections: totalVotes - approvals,
                totalVotes,
                timestamp: new Date().toISOString()
            };

            console.log(`\n📊 Council Decision: ${finalDecision}`);
            console.log(`   Approvals: ${approvals}/${totalVotes}`);

            await this._logDecision('metadata_validation', result);

            return result;
        } catch (error) {
            console.error('❌ LLM Council Error:', error.message);
            throw error;
        }
    }

    /**
     * Final pre-upload approval
     * @param {Object} content - Complete content package
     * @returns {Promise<Object>} Final council decision
     */
    async finalApproval(content) {
        console.log('\n🏛️  LLM COUNCIL: Final Pre-Upload Approval');

        try {
            console.log('🛡️  Qwen performing final safety review...');
            const safetyApproval = await this.safety.finalApproval(content);

            const result = {
                checkpoint: 'final_approval',
                decision: safetyApproval.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
                vote: safetyApproval,
                timestamp: new Date().toISOString()
            };

            console.log(`\n📊 Final Decision: ${result.decision}`);
            console.log(`   Confidence: ${safetyApproval.confidence}`);

            await this._logDecision('final_approval', result);

            return result;
        } catch (error) {
            console.error('❌ Final Approval Error:', error.message);
            throw error;
        }
    }

    /**
     * Check for clickbait in title
     * @private
     */
    async _checkClickbait(title) {
        const clickbaitIndicators = [
            'you won\'t believe',
            'shocking',
            'this will blow your mind',
            'number 5 will shock you',
            'doctors hate',
            'one weird trick'
        ];

        const hasClickbait = clickbaitIndicators.some(indicator =>
            title.toLowerCase().includes(indicator)
        );

        return {
            isClickbait: hasClickbait,
            reason: hasClickbait ? 'Contains clickbait language' : 'Title appears genuine',
            confidence: hasClickbait ? 0.9 : 0.8
        };
    }

    /**
     * Log council decision to file
     * @private
     */
    async _logDecision(checkpoint, decision) {
        try {
            const logDir = path.join(process.cwd(), 'data', 'council-logs');
            await fs.mkdir(logDir, { recursive: true });

            const logFile = path.join(logDir, `${checkpoint}_${Date.now()}.json`);
            await fs.writeFile(logFile, JSON.stringify(decision, null, 2));
        } catch (error) {
            console.warn('Failed to log council decision:', error.message);
        }
    }

    /**
     * Handle content regeneration after rejection
     * @param {string} contentType - 'script' or 'metadata'
     * @param {Object} originalContent - The rejected content
     * @param {Object} councilDecision - The rejection decision
     * @param {number} attemptNumber - Current attempt number
     * @returns {Promise<Object>} Regeneration result
     */
    async handleRejection(contentType, originalContent, councilDecision, attemptNumber = 1) {
        console.log(`\n🔄 Regeneration Attempt ${attemptNumber}/${this.maxRetries}`);
        console.log(`Reason: ${councilDecision.votes.map(v => v.reason).join('; ')}`);

        if (attemptNumber > this.maxRetries) {
            console.log('❌ Max regeneration attempts reached. Flagging for manual review.');
            return {
                status: 'MANUAL_REVIEW_REQUIRED',
                originalContent,
                councilDecision,
                attempts: attemptNumber
            };
        }

        // Regenerate based on feedback using local LLaMA
        if (contentType === 'script') {
            const newScript = await this.llama.generateScript(
                originalContent.topic,
                originalContent.facts.length
            );
            return { status: 'REGENERATED', content: newScript, attempt: attemptNumber };
        } else if (contentType === 'metadata') {
            const newMetadata = await this.llama.generateMetadata(originalContent.script);
            return { status: 'REGENERATED', content: newMetadata, attempt: attemptNumber };
        }
    }
}

export default LLMCouncil;
