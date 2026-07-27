import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';

console.log('🎬 Simple FFmpeg Test\n');

async function simpleTest() {
    try {
        const outputDir = path.join(process.cwd(), 'output', 'videos');
        await fs.mkdir(outputDir, { recursive: true });

        const outputPath = path.join(outputDir, 'test_simple.mp4');

        console.log('Creating simple 5-second video...\n');

        await new Promise((resolve, reject) => {
            ffmpeg()
                .input('color=blue:s=1080x1920:d=5')
                .inputFormat('lavfi')
                .outputOptions([
                    '-c:v', 'libx264',
                    '-t', '5',
                    '-pix_fmt', 'yuv420p',
                    '-r', '30'
                ])
                .output(outputPath)
                .on('start', (cmd) => {
                    console.log('FFmpeg command:', cmd);
                })
                .on('progress', (progress) => {
                    if (progress.percent) {
                        process.stdout.write(`\rProgress: ${Math.round(progress.percent)}%`);
                    }
                })
                .on('end', () => {
                    console.log('\n✅ Video created successfully!');
                    resolve();
                })
                .on('error', (err) => {
                    console.error('\n❌ FFmpeg error:', err.message);
                    reject(err);
                })
                .run();
        });

        const stats = await fs.stat(outputPath);
        console.log(`\n📁 File: ${path.basename(outputPath)}`);
        console.log(`📍 Path: ${outputPath}`);
        console.log(`💾 Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        console.log('\n🎉 FFmpeg is working correctly!');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

simpleTest();
