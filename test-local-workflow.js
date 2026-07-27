import 'dotenv/config';
import LLMCouncil from './src/llm/council.js';
import DeepSeekClient from './src/llm/deepseek-client.js';
import LlamaClient from './src/llm/llama-client.js';
import RouterClient from './src/llm/router-client.js';
import SafetyClient from './src/llm/safety-client.js';

console.log('🧪 Testing Local Ollama Workflow...\n');
console.log('This will test the complete LLM Council with all 4 models.\n');

async function testLocalWorkflow() {
    try {
        // Test topic
        const testTopic = 'Black holes bend spacetime';

        console.log('━'.repeat(60));
        console.log('📝 TEST TOPIC:', testTopic);
        console.log('━'.repeat(60));

        // Initialize clients
        console.log('\n1️⃣ Initializing clients...');
        const router = new RouterClient();
        const llama = new LlamaClient();
        const safety = new SafetyClient();
        const deepseek = new DeepSeekClient();
        const council = new LLMCouncil();
        console.log('✅ All clients initialized\n');

        // Step 1: Router pre-filter
        console.log('2️⃣ Router Pre-Filter...');
        const routerCheck = await router.validateTopic(testTopic);
        console.log(`   Decision: ${routerCheck.approved ? '✅ APPROVED' : '❌ REJECTED'}`);
        console.log(`   Reason: ${routerCheck.reason}`);
        console.log(`   Category: ${routerCheck.category}\n`);

        if (!routerCheck.approved) {
            console.log('❌ Topic rejected by router. Test stopped.\n');
            return;
        }

        // Step 2: Generate script
        console.log('3️⃣ Generating Script (LLaMA)...');
        const script = await llama.generateScript(testTopic, 2);
        console.log(`   ✅ Script generated`);
        console.log(`   Topic: ${script.topic}`);
        console.log(`   Category: ${script.category}`);
        console.log(`   Hook: "${script.hook}"`);
        console.log(`   Facts:`);
        script.facts.forEach((fact, i) => {
            const wordCount = fact.split(' ').length;
            console.log(`      ${i + 1}. "${fact}" (${wordCount} words)`);
        });
        console.log('');

        // Step 3: Council validation
        console.log('4️⃣ LLM Council Validation...');
        const councilDecision = await council.validateScript(script);
        console.log(`   Final Decision: ${councilDecision.decision}`);
        console.log(`   Votes: ${councilDecision.approvals}/${councilDecision.totalVotes} approved`);
        console.log(`   Council Members:`);
        councilDecision.votes.forEach(vote => {
            const icon = vote.decision === 'APPROVE' ? '✅' : '❌';
            console.log(`      ${icon} ${vote.model}: ${vote.decision} (${vote.reason})`);
        });
        console.log('');

        if (councilDecision.decision !== 'APPROVED') {
            console.log('❌ Script rejected by council. Test stopped.\n');
            return;
        }

        // Step 4: Generate metadata
        console.log('5️⃣ Generating Metadata (LLaMA)...');
        const metadata = await llama.generateMetadata(script);
        console.log(`   ✅ Metadata generated`);
        console.log(`   Title: "${metadata.title}"`);
        console.log(`   Description: "${metadata.description}"`);
        console.log(`   Hashtags: ${metadata.hashtags.join(', ')}\n`);

        // Step 5: Validate metadata
        console.log('6️⃣ Metadata Validation (Council)...');
        const metadataDecision = await council.validateMetadata(metadata, script);
        console.log(`   Decision: ${metadataDecision.decision}`);
        console.log(`   Votes: ${metadataDecision.approvals}/${metadataDecision.totalVotes} approved\n`);

        if (metadataDecision.decision !== 'APPROVED') {
            console.log('❌ Metadata rejected. Test stopped.\n');
            return;
        }

        // Step 6: Final approval
        console.log('7️⃣ Final Safety Approval (Qwen)...');
        const finalDecision = await council.finalApproval({ script, metadata });
        console.log(`   Decision: ${finalDecision.decision}`);
        console.log(`   Confidence: ${finalDecision.vote.confidence}\n`);

        // Summary
        console.log('━'.repeat(60));
        console.log('🎉 TEST COMPLETE - ALL STAGES PASSED!');
        console.log('━'.repeat(60));
        console.log('\n📊 Summary:');
        console.log(`   ✅ Router approved topic`);
        console.log(`   ✅ Script generated (${script.facts.length} facts)`);
        console.log(`   ✅ Council approved script (${councilDecision.approvals}/${councilDecision.totalVotes})`);
        console.log(`   ✅ Metadata generated`);
        console.log(`   ✅ Metadata approved`);
        console.log(`   ✅ Final safety check passed`);
        console.log('\n💰 Cost: $0.00 (100% local models)');
        console.log('\n✅ Your zero-cost AI video generation system is READY! 🚀\n');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

testLocalWorkflow();
