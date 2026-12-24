import { pathToFileURL } from 'node:url';
import fs from 'fs/promises';
import path from 'path';
import LLMCouncil from '../llm/council.js';
import ManualUploadPrep from '../upload/manual-prep.js';
import ComfyUIVideoRenderer from '../video/comfyui-renderer.js';
import Deduplication from './deduplication.js';
import MetadataGenerator from './metadata-generator.js';
import ScriptGenerator from './script-generator.js';
import TrendDiscovery from './trend-discovery.js';

/**
 * Main Workflow Orchestrator
 * Executes the complete AutoFacts AI pipeline
 */
class MainWorkflow {
    constructor() {
        this.trendDiscovery = new TrendDiscovery();
        this.deduplication = new Deduplication();
        this.scriptGenerator = new ScriptGenerator();
        this.metadataGenerator = new MetadataGenerator();
        this.videoRenderer = new ComfyUIVideoRenderer();
        this.uploadPrep = new ManualUploadPrep();
        this.council = new LLMCouncil();
    }

    /**
     * Execute complete workflow
     * @returns {Promise<Object>} Workflow result
     */
    async execute() {
        console.log('\n╔════════════════════════════════════════════════════════════════╗');
        console.log('║              AUTOFACTS AI - WORKFLOW EXECUTION                 ║');
        console.log('╚════════════════════════════════════════════════════════════════╝\n');
        console.log(`Started: ${new Date().toLocaleString()}\n`);

        const workflowId = `workflow_${Date.now()}`;
        const result = {
            workflowId,
            startTime: new Date().toISOString(),
            steps: [],
            status: 'running'
        };

        try {
            // STEP 1: Trend Discovery
            const trends = await this.trendDiscovery.discoverTrends();
            result.steps.push({ step: 1, name: 'trend_discovery', status: 'completed', count: trends.length });

            if (trends.length === 0) {
                throw new Error('No valid trends discovered');
            }

            // STEP 2: Deduplication
            const uniqueTopics = await this.deduplication.filterDuplicates(trends);
            result.steps.push({ step: 2, name: 'deduplication', status: 'completed', count: uniqueTopics.length });

            if (uniqueTopics.length === 0) {
                throw new Error('All topics are duplicates');
            }

            // Select first unique topic
            const selectedTopic = uniqueTopics[0];
            console.log(`\n✅ Selected Topic: ${selectedTopic.topic}`);

            // STEP 3: Script Generation + Council Validation
            const scriptResult = await this.scriptGenerator.generateScript(selectedTopic);

            if (scriptResult.status === 'MANUAL_REVIEW_REQUIRED') {
                result.status = 'manual_review_required';
                result.reason = 'Script generation failed after max attempts';
                await this._saveWorkflowResult(result);
                return result;
            }

            const { script, councilDecision: scriptDecision } = scriptResult;
            result.steps.push({ step: 3, name: 'script_generation', status: 'completed' });
            result.steps.push({ step: 4, name: 'script_validation', status: 'approved', attempts: scriptResult.attempt });

            // STEP 5: Video Assembly
            const video = await this.videoRenderer.renderVideo(script, {});
            result.steps.push({ step: 5, name: 'video_assembly', status: 'completed', filename: video.filename });

            // STEP 6: Metadata Generation + Council Validation
            const metadataResult = await this.metadataGenerator.generateMetadata(script);

            if (metadataResult.status === 'MANUAL_REVIEW_REQUIRED') {
                result.status = 'manual_review_required';
                result.reason = 'Metadata generation failed after max attempts';
                await this._saveWorkflowResult(result);
                return result;
            }

            const { metadata, councilDecision: metadataDecision } = metadataResult;
            result.steps.push({ step: 6, name: 'metadata_generation', status: 'completed' });
            result.steps.push({ step: 7, name: 'metadata_validation', status: 'approved', attempts: metadataResult.attempt });

            // STEP 7: Final Council Approval
            console.log('\n🏛️  FINAL APPROVAL CHECKPOINT');
            const finalApproval = await this.council.finalApproval({
                script,
                metadata,
                video
            });

            if (finalApproval.decision !== 'APPROVED') {
                result.status = 'rejected_final_approval';
                result.reason = finalApproval.vote.reason;
                await this._saveWorkflowResult(result);
                return result;
            }

            result.steps.push({ step: 8, name: 'final_approval', status: 'approved' });

            // STEP 8: Upload Preparation
            const uploadResult = await this.uploadPrep.prepareForManualUpload(video, metadata, script);
            result.steps.push({
                step: 9,
                name: 'upload_preparation',
                status: 'completed',
                uploadNumber: uploadResult.uploadNumber,
                remainingManualUploads: uploadResult.remainingManualUploads
            });

            // Save topic to history
            await this.trendDiscovery.saveTopicToHistory(selectedTopic);

            // Workflow complete
            result.status = 'completed';
            result.endTime = new Date().toISOString();
            result.output = {
                video: video.filename,
                title: metadata.title,
                uploadNumber: uploadResult.uploadNumber
            };

            await this._saveWorkflowResult(result);

            console.log('\n╔════════════════════════════════════════════════════════════════╗');
            console.log('║                  WORKFLOW COMPLETED SUCCESSFULLY               ║');
            console.log('╚════════════════════════════════════════════════════════════════╝\n');
            console.log(`Video: ${video.filename}`);
            console.log(`Title: ${metadata.title}`);
            console.log(`Upload #: ${uploadResult.uploadNumber}/${process.env.MANUAL_UPLOAD_THRESHOLD || 50}`);
            console.log(`\nCompleted: ${new Date().toLocaleString()}\n`);

            return result;

        } catch (error) {
            console.error('\n❌ WORKFLOW FAILED:', error.message);
            result.status = 'failed';
            result.error = error.message;
            result.endTime = new Date().toISOString();
            await this._saveWorkflowResult(result);
            throw error;
        }
    }

    /**
     * Save workflow result to file
     * @private
     */
    async _saveWorkflowResult(result) {
        try {
            const resultsDir = path.join(process.cwd(), 'data', 'workflow-results');
            await fs.mkdir(resultsDir, { recursive: true });

            const filename = `${result.workflowId}.json`;
            const filepath = path.join(resultsDir, filename);

            await fs.writeFile(filepath, JSON.stringify(result, null, 2));
            console.log(`\n💾 Workflow result saved: ${filename}`);
        } catch (error) {
            console.warn('Failed to save workflow result:', error.message);
        }
    }
}

// Execute workflow if run directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const workflow = new MainWorkflow();
    workflow.execute()
        .then(() => {
            console.log('✅ Workflow execution complete');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Workflow execution failed:', error);
            process.exit(1);
        });
}

export default MainWorkflow;
