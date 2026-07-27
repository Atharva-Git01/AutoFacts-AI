import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';
import ComfyUIClient from '../image/comfyui-client.js';

/**
 * ComfyUI Video Renderer
 * Creates videos using AI-generated images from ComfyUI + FFmpeg slideshow
 */
class ComfyUIVideoRenderer {
    constructor() {
        this.comfyClient = new ComfyUIClient();
        this.width = parseInt(process.env.VIDEO_WIDTH || '1080');
        this.height = parseInt(process.env.VIDEO_HEIGHT || '1920');
        this.outputDir = path.join(process.cwd(), 'output', 'videos');
        this.imagesDir = path.join(process.cwd(), 'output', 'images');
        this.secondsPerImage = 5; // Duration each image is shown
    }

    /**
     * Render video from script using ComfyUI images
     * @param {Object} script - Approved script
     * @param {Object} metadata - Approved metadata
     * @returns {Promise<Object>} Video file info
     */
    async renderVideo(script, metadata) {
        console.log('\n🎬 STEP 5: Video Assembly (ComfyUI + FFmpeg)');
        console.log(`Creating ${this.width}x${this.height} AI-powered video...`);

        try {
            // Check if ComfyUI is available
            const health = await this.comfyClient.healthCheck();
            if (!health.available) {
                throw new Error('ComfyUI is not running. Please start ComfyUI first.');
            }
            console.log('✅ ComfyUI connected');

            // Create output directories
            await fs.mkdir(this.outputDir, { recursive: true });
            await fs.mkdir(this.imagesDir, { recursive: true });

            // Generate images for each fact
            const images = await this.comfyClient.generateImagesForScript(script);
            console.log(`✅ Generated ${images.length} images`);

            // Save images to disk
            const imagePaths = [];
            for (let i = 0; i < images.length; i++) {
                const imagePath = path.join(this.imagesDir, `fact_${Date.now()}_${i}.png`);
                await this.comfyClient.saveImage(images[i].imageBuffer, imagePath);
                imagePaths.push(imagePath);
                console.log(`   Saved: fact_${i}.png`);
            }

            // Create slideshow video
            const timestamp = Date.now();
            const outputFilename = `video_${timestamp}.mp4`;
            const outputPath = path.join(this.outputDir, outputFilename);

            console.log('\n🎞️  Creating slideshow video...');
            await this._createSlideshow(imagePaths, script, outputPath);

            const stats = await fs.stat(outputPath);
            const duration = images.length * this.secondsPerImage;

            console.log(`\n✅ Video created: ${outputFilename}`);
            console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
            console.log(`   Duration: ${duration} seconds`);
            console.log(`   Images: ${images.length}`);

            return {
                filename: outputFilename,
                path: outputPath,
                duration,
                size: stats.size,
                resolution: `${this.width}x${this.height}`,
                images: images.length,
                created_at: new Date().toISOString()
            };

        } catch (error) {
            console.error('❌ Video Rendering Error:', error.message);
            throw error;
        }
    }

    /**
     * Create slideshow video from images
     * @private
     */
    async _createSlideshow(imagePaths, script, outputPath) {
        return new Promise(async (resolve, reject) => {
            try {
                // Create concat file for FFmpeg
                const concatPath = path.join(this.imagesDir, `concat_${Date.now()}.txt`);

                // Build concat file content
                let concatContent = '';
                for (const imagePath of imagePaths) {
                    // Escape backslashes for Windows paths
                    const escapedPath = imagePath.replace(/\\/g, '/');
                    concatContent += `file '${escapedPath}'\n`;
                    concatContent += `duration ${this.secondsPerImage}\n`;
                }
                // Add last image again (FFmpeg concat requirement)
                const lastPath = imagePaths[imagePaths.length - 1].replace(/\\/g, '/');
                concatContent += `file '${lastPath}'\n`;

                await fs.writeFile(concatPath, concatContent);

                // Create video with FFmpeg
                ffmpeg()
                    .input(concatPath)
                    .inputOptions([
                        '-f', 'concat',
                        '-safe', '0'
                    ])
                    .outputOptions([
                        '-c:v', 'libx264',
                        '-pix_fmt', 'yuv420p',
                        '-r', '30',
                        '-vf', `scale=${this.width}:${this.height}:force_original_aspect_ratio=decrease,pad=${this.width}:${this.height}:(ow-iw)/2:(oh-ih)/2:black`
                    ])
                    .output(outputPath)
                    .on('start', (commandLine) => {
                        console.log('   FFmpeg started');
                    })
                    .on('progress', (progress) => {
                        if (progress.percent) {
                            process.stdout.write(`\r   Progress: ${Math.round(progress.percent)}%`);
                        }
                    })
                    .on('end', async () => {
                        console.log('\n   ✓ Video rendering complete');
                        // Cleanup concat file
                        try {
                            await fs.unlink(concatPath);
                        } catch (e) {
                            // Ignore cleanup errors
                        }
                        resolve();
                    })
                    .on('error', (err) => {
                        console.error('\n   ✗ FFmpeg error:', err.message);
                        reject(err);
                    })
                    .run();

            } catch (error) {
                reject(error);
            }
        });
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

export default ComfyUIVideoRenderer;
