import ComfyUIVideoRenderer from './src/video/comfyui-renderer.js';

/**
 * Quick test to generate a video with ComfyUI
 */
async function testVideoGeneration() {
    console.log('🧪 Testing ComfyUI Video Generation\n');

    const testScript = {
        topic: 'Black Holes',
        category: 'space_facts',
        hook: 'Discover the mysteries of black holes!',
        facts: [
            'Black holes bend spacetime itself',
            'Nothing can escape their gravitational pull',
            'They form from collapsed massive stars'
        ]
    };

    const testMetadata = {
        title: 'Mind-Blowing Black Hole Facts',
        description: 'Discover the incredible power of black holes'
    };

    try {
        const renderer = new ComfyUIVideoRenderer();

        console.log('📝 Test Script:');
        console.log(`   Topic: ${testScript.topic}`);
        console.log(`   Category: ${testScript.category}`);
        console.log(`   Facts: ${testScript.facts.length}`);

        const video = await renderer.renderVideo(testScript, testMetadata);

        console.log('\n✅ VIDEO GENERATION SUCCESSFUL!');
        console.log('═══════════════════════════════════════');
        console.log(`📁 Filename: ${video.filename}`);
        console.log(`📍 Path: ${video.path}`);
        console.log(`⏱️  Duration: ${video.duration} seconds`);
        console.log(`📊 Size: ${(video.size / 1024 / 1024).toFixed(2)} MB`);
        console.log(`🖼️  Images: ${video.images}`);
        console.log(`📐 Resolution: ${video.resolution}`);
        console.log('═══════════════════════════════════════\n');

        console.log('🎉 Your first AI-powered video is ready!');
        console.log(`\n💡 Open the video at: ${video.path}\n`);

    } catch (error) {
        console.error('\n❌ Test Failed:', error.message);

        if (error.message.includes('ComfyUI is not running')) {
            console.log('\n⚠️  ComfyUI is not running!');
            console.log('Start ComfyUI with:');
            console.log('   cd C:\\ComfyUI');
            console.log('   python main.py\n');
        }

        process.exit(1);
    }
}

testVideoGeneration();
