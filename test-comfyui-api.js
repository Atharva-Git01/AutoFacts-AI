import fetch from 'node-fetch';

async function testComfyUI() {
    try {
        // Test 1: Health Check
        console.log('🔍 Testing ComfyUI connection...');
        const response = await fetch('http://127.0.0.1:8188/system_stats');
        const stats = await response.json();
        console.log('✅ ComfyUI is running!');
        console.log(`   VRAM: ${stats.system.vram_total} MB`);
        console.log(`   Device: ${stats.system.device_name || 'GPU'}`);

        // Test 2: List Models
        console.log('\n📦 Available Models:');
        const modelsResponse = await fetch('http://127.0.0.1:8188/object_info');
        const objectInfo = await modelsResponse.json();

        if (objectInfo.CheckpointLoaderSimple) {
            const checkpoints = objectInfo.CheckpointLoaderSimple.input.required.ckpt_name[0];
            console.log('   Checkpoints:');
            checkpoints.forEach(model => console.log(`     - ${model}`));
        }

        console.log('\n✅ All tests passed!');
        console.log('🎉 ComfyUI is ready for AutoFacts AI integration!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('\n⚠️ Make sure ComfyUI is running:');
        console.log('   cd C:\\ComfyUI');
        console.log('   python main.py');
    }
}

testComfyUI();
