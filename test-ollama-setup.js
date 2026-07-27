import 'dotenv/config';
import OllamaClient from './src/llm/ollama-client.js';

console.log('🧪 Testing Ollama Setup...\n');

const models = [
    { name: 'llama3:8b', role: 'Script Generation (Primary Content Generator)' },
    { name: 'qwen2.5:7b-instruct', role: 'Safety & Validation (Policy & Tie-Breaker)' },
    { name: 'deepseek-r1:7b', role: 'Fact Checking (Reasoning & Cross-Validation)' },
    { name: 'phi3:mini', role: 'Router/Guard (Pre-Filter)' }
];

async function testOllamaSetup() {
    console.log('1️⃣ Checking Ollama Server...');

    const testClient = new OllamaClient('llama3:8b');
    const serverRunning = await testClient.isServerRunning();

    if (!serverRunning) {
        console.error('❌ Ollama server is not running!');
        console.log('\n💡 Please start Ollama:');
        console.log('   - Open Ollama app');
        console.log('   - Or run: ollama serve');
        process.exit(1);
    }

    console.log('✅ Ollama server is running\n');

    console.log('2️⃣ Checking Models...\n');

    const results = [];

    for (const model of models) {
        console.log(`Testing: ${model.name} (${model.role})`);

        const client = new OllamaClient(model.name);
        const health = await client.healthCheck();

        if (health.status === 'healthy') {
            console.log(`   ✅ Ready - Response time: ${health.responseTime}`);
            results.push({ model: model.name, status: 'ready', time: health.responseTime });
        } else {
            console.log(`   ❌ ${health.message}`);
            results.push({ model: model.name, status: 'error', message: health.message });
        }
        console.log('');
    }

    console.log('━'.repeat(60));
    console.log('\n📊 Summary:\n');

    const ready = results.filter(r => r.status === 'ready').length;
    const total = results.length;

    console.log(`Models Ready: ${ready}/${total}`);

    if (ready === total) {
        console.log('\n✅ All models are ready! You can proceed with the migration.\n');

        console.log('Next steps:');
        console.log('1. Run: node test-local-workflow.js (to test full workflow)');
        console.log('2. Or start using the local models in your workflow\n');
    } else {
        console.log('\n⚠️  Some models are missing. Please install them:\n');

        results
            .filter(r => r.status === 'error')
            .forEach(r => {
                const modelInfo = models.find(m => m.name === r.model);
                console.log(`ollama pull ${r.model}  # ${modelInfo.role}`);
            });

        console.log('');
    }
}

testOllamaSetup().catch(error => {
    console.error('Test failed:', error.message);
    process.exit(1);
});
