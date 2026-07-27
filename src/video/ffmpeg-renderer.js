import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * FFmpeg Video Renderer
 * Creates 9:16 vertical videos with text overlays
 */
class VideoRenderer {
    constructor() {
        this.width = parseInt(process.env.VIDEO_WIDTH || '1080');
        this.height = parseInt(process.env.VIDEO_HEIGHT || '1920');
        this.minDuration = parseInt(process.env.VIDEO_MIN_DURATION || '25');
        this.maxDuration = parseInt(process.env.VIDEO_MAX_DURATION || '40');
        this.outputDir = path.join(process.cwd(), 'output', 'videos');
    }

    /**
     * Render video from script
     * @param {Object} script - Approved script
     * @param {Object} metadata - Approved metadata
     * @returns {Promise<Object>} Video file info
     */
    async renderVideo(script, metadata) {
        console.log('\n🎬 STEP 5: Video Assembly');
        console.log(`Creating ${this.width}x${this.height} video...`);

        try {
            await fs.mkdir(this.outputDir, { recursive: true });

            const timestamp = Date.now();
            const outputFilename = `video_${timestamp}.mp4`;
            const outputPath = path.join(this.outputDir, outputFilename);

            // Calculate duration based on facts
            const duration = this._calculateDuration(script.facts.length);
            console.log(`   Duration: ${duration} seconds`);

            // Create video with text overlay
            await this._createVideo(script, duration, outputPath);

            const stats = await fs.stat(outputPath);

            console.log(`✅ Video created: ${outputFilename}`);
            console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

            return {
                filename: outputFilename,
                path: outputPath,
                duration,
                size: stats.size,
                resolution: `${this.width}x${this.height}`,
                created_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('❌ Video Rendering Error:', error.message);
            throw error;
        }
    }

    /**
     * Calculate video duration based on content
     * @private
     */
    _calculateDuration(factCount) {
        // Base duration: 5 seconds per fact + 10 seconds for hook/outro
        const baseDuration = (factCount * 5) + 10;

        // Clamp to min/max range
        return Math.max(
            this.minDuration,
            Math.min(this.maxDuration, baseDuration)
        );
    }

    /**
     * Create video with FFmpeg
     * @private
     */
    async _createVideo(script, duration, outputPath) {
        return new Promise((resolve, reject) => {
            // Create a solid color background
            const backgroundColor = this._getBackgroundColor(script.category);

            // Build text content
            const textContent = this._buildTextContent(script);

            // FFmpeg command to create video
            ffmpeg()
                .input(`color=c=${backgroundColor}:s=${this.width}x${this.height}:d=${duration}`)
                .inputOptions(['-f', 'lavfi'])
                .outputOptions([
                    '-vf', this._buildTextFilter(textContent, duration),
                    '-c:v', 'libx264',
                    '-t', duration.toString(),
                    '-pix_fmt', 'yuv420p',
                    '-r', '30'
                ])
                .output(outputPath)
                .on('start', (commandLine) => {
                    console.log('   FFmpeg command:', commandLine);
                })
                .on('progress', (progress) => {
                    if (progress.percent) {
                        process.stdout.write(`\r   Progress: ${Math.round(progress.percent)}%`);
                    }
                })
                .on('end', () => {
                    console.log('\n   ✓ Video rendering complete');
                    resolve();
                })
                .on('error', (err) => {
                    console.error('\n   ✗ FFmpeg error:', err.message);
                    reject(err);
                })
                .run();
        });
    }

    /**
     * Get background color based on category
     * @private
     */
    _getBackgroundColor(category) {
        const colors = {
            space_facts: '#0a0e27',
            brain_facts: '#1a1a2e',
            psychology: '#16213e',
            history: '#2c2416',
            animals: '#1e3a1e'
        };
        return colors[category] || '#1a1a1a';
    }

    /**
     * Build text content for video
     * @private
     */
    _buildTextContent(script) {
        let content = `${script.hook}\n\n`;
        script.facts.forEach((fact, i) => {
            content += `${i + 1}. ${fact}\n\n`;
        });
        return content;
    }

    /**
     * Build FFmpeg text filter
     * @private
     */
    _buildTextFilter(text, duration) {
        // Escape special characters for FFmpeg
        const escapedText = text
            .replace(/\\/g, '\\\\\\\\')
            .replace(/'/g, "\\'")
            .replace(/:/g, '\\:');

        // Use Windows font path with proper escaping
        const fontPath = 'C\\\\:/Windows/Fonts/arial.ttf';

        // Create text overlay with fade in/out
        return `drawtext=text='${escapedText}':fontcolor=white:fontsize=48:box=1:boxcolor=black@0.5:boxborderw=10:x=(w-text_w)/2:y=(h-text_h)/2:fontfile=${fontPath},fade=in:0:30,fade=out:st=${duration - 1}:d=1`;
    }

    /**
     * Create thumbnail from video
     * @param {string} videoPath - Path to video file
     * @returns {Promise<string>} Thumbnail path
     */
    async createThumbnail(videoPath) {
        return new Promise((resolve, reject) => {
            const thumbnailPath = videoPath.replace('.mp4', '_thumbnail.jpg');

            ffmpeg(videoPath)
                .screenshots({
                    timestamps: ['50%'],
                    filename: path.basename(thumbnailPath),
                    folder: path.dirname(thumbnailPath),
                    size: `${this.width}x${this.height}`
                })
                .on('end', () => {
                    console.log(`✅ Thumbnail created: ${path.basename(thumbnailPath)}`);
                    resolve(thumbnailPath);
                })
                .on('error', (err) => {
                    console.error('❌ Thumbnail creation error:', err.message);
                    reject(err);
                });
        });
    }
}

export default VideoRenderer;
