import 'dotenv/config';
import LlamaClient from './src/llm/llama-client.js';
import RouterClient from './src/llm/router-client.js';

console.log('🧪 Quick Test - Router + LLaMA\n');

async function quickTest() {
    try {
        const topic = 'Black holes';

        // Test 1: Router
        console.log('1️⃣ Testing Router...');
        const router = new RouterClient();
        const routerResult = await router.validateTopic(topic);
        console.log(`   ✅ Router: ${routerResult.approved ? 'APPROVED' : 'REJECTED'}`);
        console.log(`   Category: ${routerResult.category}\n`);

        // Test 2: LLaMA Script Generation
        console.log('2️⃣ Testing LLaMA Script Generation...');
        const llama = new LlamaClient();
        const script = await llama.generateScript(topic, 2);
        console.log(`   ✅ Script generated`);
        console.log(`   Facts: ${script.facts.length}`);
        script.facts.forEach((fact, i) => {
            const words = fact.split(' ').length;
            console.log(`      ${i + 1}. "${fact}" (${words} words)`);
        });
        console.log('');

        // Test 3: LLaMA Metadata Generation
        console.log('3️⃣ Testing LLaMA Metadata Generation...');
        const metadata = await llama.generateMetadata(script);
        console.log(`   ✅ Metadata generated`);
        console.log(`   Title: "${metadata.title}"`);
        console.log(`   Hashtags: ${metadata.hashtags.join(', ')}\n`);

        console.log('━'.repeat(60));
        console.log('✅ ALL TESTS PASSED!');
        console.log('━'.repeat(60));
        console.log('\n💰 Cost: $0.00');
        console.log('\n🎉 Your local models are working perfectly!\n');
        console.log('Next step: Run full workflow with `npm run workflow`\n');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

quickTest();
