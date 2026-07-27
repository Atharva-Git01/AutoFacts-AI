import fs from 'fs/promises';
import path from 'path';

/**
 * Manual Upload Preparation
 * Prepares videos for manual upload (first 50 videos)
 */
class ManualUploadPrep {
    constructor() {
        this.uploadLogFile = path.join(process.cwd(), 'data', 'upload-log.template.json');
        this.manualThreshold = parseInt(process.env.MANUAL_UPLOAD_THRESHOLD || '50');
        this.uploadInstructionsDir = path.join(process.cwd(), 'output', 'upload-instructions');
    }

    /**
     * Check if automation is enabled
     * @returns {Promise<boolean>} True if automation is allowed
     */
    async isAutomationEnabled() {
        try {
            const log = await this._loadUploadLog();
            return log.automation_enabled || log.manual_upload_count >= this.manualThreshold;
        } catch (error) {
            return false;
        }
    }

    /**
     * Prepare video for manual upload
     * @param {Object} video - Video file info
     * @param {Object} metadata - YouTube metadata
     * @param {Object} script - Script content
     * @returns {Promise<Object>} Upload instructions
     */
    async prepareForManualUpload(video, metadata, script) {
        console.log('\n📤 STEP 8: Upload Preparation (Manual)');

        try {
            const log = await this._loadUploadLog();
            const uploadNumber = log.manual_upload_count + 1;

            console.log(`   Upload #${uploadNumber}/${this.manualThreshold}`);

            // Create upload instructions
            const instructions = this._generateInstructions(
                uploadNumber,
                video,
                metadata,
                script
            );

            // Save instructions to file
            await this._saveInstructions(uploadNumber, instructions);

            // Update upload log
            await this._updateUploadLog(uploadNumber, video, metadata);

            console.log(`✅ Upload instructions created`);
            console.log(`   Remaining manual uploads: ${this.manualThreshold - uploadNumber}`);

            if (uploadNumber >= this.manualThreshold) {
                console.log('\n🎉 Manual upload threshold reached! Automation will be enabled.');
            }

            return {
                uploadNumber,
                instructions,
                remainingManualUploads: Math.max(0, this.manualThreshold - uploadNumber),
                automationEnabled: uploadNumber >= this.manualThreshold
            };
        } catch (error) {
            console.error('❌ Upload Preparation Error:', error.message);
            throw error;
        }
    }

    /**
     * Generate upload instructions
     * @private
     */
    _generateInstructions(uploadNumber, video, metadata, script) {
        return {
            upload_number: uploadNumber,
            video_file: video.filename,
            video_path: video.path,

            youtube_metadata: {
                title: metadata.title,
                description: metadata.description,
                hashtags: metadata.hashtags,
                category: 'Education',
                privacy: 'Public',
                made_for_kids: false
            },

            upload_steps: [
                '1. Go to YouTube Studio (https://studio.youtube.com)',
                '2. Click "CREATE" → "Upload videos"',
                `3. Select file: ${video.filename}`,
                '4. Enter the following details:',
                `   - Title: ${metadata.title}`,
                `   - Description: ${metadata.description}`,
                `   - Hashtags: ${metadata.hashtags.join(' ')}`,
                '5. Set as "Not made for kids"',
                '6. Category: Education',
                '7. Add to playlist: "AutoFacts" (create if needed)',
                '8. Click "NEXT" through all steps',
                '9. Set visibility to "Public"',
                '10. Click "PUBLISH"'
            ],

            content_info: {
                topic: script.topic,
                category: script.category,
                facts_count: script.facts.length,
                duration: video.duration
            },

            created_at: new Date().toISOString()
        };
    }

    /**
     * Save upload instructions to file
     * @private
     */
    async _saveInstructions(uploadNumber, instructions) {
        try {
            await fs.mkdir(this.uploadInstructionsDir, { recursive: true });

            const filename = `upload_${String(uploadNumber).padStart(3, '0')}.json`;
            const filepath = path.join(this.uploadInstructionsDir, filename);

            // Also create a human-readable text version
            const textFilename = `upload_${String(uploadNumber).padStart(3, '0')}.txt`;
            const textFilepath = path.join(this.uploadInstructionsDir, textFilename);

            const textContent = `
╔════════════════════════════════════════════════════════════════╗
║              YOUTUBE SHORTS UPLOAD INSTRUCTIONS                ║
║                    Upload #${uploadNumber}/${this.manualThreshold}                          ║
╚════════════════════════════════════════════════════════════════╝

VIDEO FILE: ${instructions.video_file}
LOCATION: ${instructions.video_path}

YOUTUBE METADATA:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Title: ${instructions.youtube_metadata.title}

Description:
${instructions.youtube_metadata.description}

Hashtags: ${instructions.youtube_metadata.hashtags.join(' ')}

Category: ${instructions.youtube_metadata.category}
Privacy: ${instructions.youtube_metadata.privacy}
Made for Kids: ${instructions.youtube_metadata.made_for_kids ? 'Yes' : 'No'}

UPLOAD STEPS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${instructions.upload_steps.join('\n')}

CONTENT INFO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Topic: ${instructions.content_info.topic}
Category: ${instructions.content_info.category}
Facts: ${instructions.content_info.facts_count}
Duration: ${instructions.content_info.duration} seconds

Created: ${instructions.created_at}
`;

            await fs.writeFile(filepath, JSON.stringify(instructions, null, 2));
            await fs.writeFile(textFilepath, textContent);

            console.log(`   💾 Instructions saved: ${filename}`);
        } catch (error) {
            console.warn('Failed to save upload instructions:', error.message);
        }
    }

    /**
     * Update upload log
     * @private
     */
    async _updateUploadLog(uploadNumber, video, metadata) {
        try {
            const log = await this._loadUploadLog();

            log.manual_upload_count = uploadNumber;
            log.automation_enabled = uploadNumber >= this.manualThreshold;

            log.uploads.push({
                upload_number: uploadNumber,
                video_filename: video.filename,
                title: metadata.title,
                uploaded_at: new Date().toISOString(),
                method: 'manual'
            });

            log.last_updated = new Date().toISOString();

            await fs.writeFile(this.uploadLogFile, JSON.stringify(log, null, 2));
        } catch (error) {
            console.warn('Failed to update upload log:', error.message);
        }
    }

    /**
     * Load upload log
     * @private
     */
    async _loadUploadLog() {
        try {
            const content = await fs.readFile(this.uploadLogFile, 'utf-8');
            return JSON.parse(content);
        } catch (error) {
            return {
                manual_upload_count: 0,
                automation_enabled: false,
                uploads: [],
                last_updated: null
            };
        }
    }
}

export default ManualUploadPrep;
