import VideoRenderer from './src/video/ffmpeg-renderer.js';

console.log('🎬 Video Generation Debug Test\n');

async function debugTest() {
    try {
        console.log('1. Creating renderer...');
        const renderer = new VideoRenderer();
        console.log('   ✅ Renderer created');
        console.log(`   Output dir: ${renderer.outputDir}`);

        console.log('\n2. Creating test script...');
        const testScript = {
            topic: 'Black holes',
            category: 'space_facts',
            hook: 'Amazing space facts!',
            facts: [
                'Black holes bend space.',
                'Nothing escapes them.'
            ]
        };
        console.log('   ✅ Script created');

        console.log('\n3. Calling renderVideo...');
        const video = await renderer.renderVideo(testScript, {});

        console.log('\n✅ SUCCESS!');
        console.log(`Video: ${video.filename}`);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

debugTest();
