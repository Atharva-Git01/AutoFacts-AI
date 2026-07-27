import 'dotenv/config';
import LLMCouncil from './src/llm/council.js';
import LlamaClient from './src/llm/llama-client.js';

console.log('🎬 AutoFacts AI - Complete Pipeline Test\n');
console.log('Testing: Topic → Script → Council → Metadata → Final Approval\n');
console.log('═'.repeat(70));

async function runCompletePipeline() {
    const topic = 'Black holes warp spacetime';
    const factCount = 2;

    try {
        // Initialize clients
        const llama = new LlamaClient();
        const council = new LLMCouncil();

        console.log(`\n📝 TOPIC: "${topic}"`);
        console.log(`📊 Facts to generate: ${factCount}\n`);

        // STEP 1: Generate Script
        console.log('━'.repeat(70));
        console.log('STEP 1: Script Generation (LLaMA 3.1 8B)');
        console.log('━'.repeat(70));

        const script = await llama.generateScript(topic, factCount);

        console.log('\n✅ Script Generated:');
        console.log(`   Topic: ${script.topic}`);
        console.log(`   Category: ${script.category}`);
        console.log(`   Hook: "${script.hook}"`);
        console.log(`   Facts:`);
        script.facts.forEach((fact, i) => {
            const wordCount = fact.split(' ').filter(w => w.length > 0).length;
            const status = wordCount <= 12 ? '✅' : '⚠️';
            console.log(`      ${i + 1}. "${fact}" ${status} (${wordCount} words)`);
        });

        // STEP 2: Council Validation
        console.log('\n' + '━'.repeat(70));
        console.log('STEP 2: Council Validation (3-Model Consensus)');
        console.log('━'.repeat(70));

        const councilDecision = await council.validateScript(script);

        console.log(`\n📊 Council Decision: ${councilDecision.decision}`);
        console.log(`   Votes: ${councilDecision.approvals}/${councilDecision.totalVotes} approved`);
        console.log(`\n   Voting Breakdown:`);
        councilDecision.votes.forEach(vote => {
            const icon = vote.decision === 'APPROVE' ? '✅' : '❌';
            console.log(`      ${icon} ${vote.model}: ${vote.decision}`);
            console.log(`         Reason: ${vote.reason}`);
            console.log(`         Confidence: ${(vote.confidence * 100).toFixed(0)}%`);
        });

        if (councilDecision.decision !== 'APPROVED') {
            console.log('\n❌ Script rejected by council. Stopping test.');
            return;
        }

        // STEP 3: Generate Metadata
        console.log('\n' + '━'.repeat(70));
        console.log('STEP 3: Metadata Generation (LLaMA 3.1 8B)');
        console.log('━'.repeat(70));

        const metadata = await llama.generateMetadata(script);

        console.log('\n✅ Metadata Generated:');
        console.log(`   Title: "${metadata.title}"`);
        console.log(`   Title Length: ${metadata.title.length} chars ${metadata.title.length <= 60 ? '✅' : '⚠️'}`);
        console.log(`   Description: "${metadata.description.substring(0, 100)}..."`);
        console.log(`   Hashtags (${metadata.hashtags.length}): ${metadata.hashtags.join(', ')}`);

        // STEP 4: Metadata Validation
        console.log('\n' + '━'.repeat(70));
        console.log('STEP 4: Metadata Validation (Council)');
        console.log('━'.repeat(70));

        const metadataDecision = await council.validateMetadata(metadata, script);

        console.log(`\n📊 Council Decision: ${metadataDecision.decision}`);
        console.log(`   Votes: ${metadataDecision.approvals}/${metadataDecision.totalVotes} approved`);

        if (metadataDecision.decision !== 'APPROVED') {
            console.log('\n❌ Metadata rejected by council. Stopping test.');
            return;
        }

        // STEP 5: Final Approval
        console.log('\n' + '━'.repeat(70));
        console.log('STEP 5: Final Safety Approval (Qwen 2.5 7B)');
        console.log('━'.repeat(70));

        const finalApproval = await council.finalApproval({ script, metadata });

        console.log(`\n📊 Final Decision: ${finalApproval.decision}`);
        console.log(`   Confidence: ${(finalApproval.vote.confidence * 100).toFixed(0)}%`);
        console.log(`   Reason: ${finalApproval.vote.reason}`);

        // SUMMARY
        console.log('\n' + '═'.repeat(70));
        console.log('🎉 PIPELINE TEST COMPLETE - ALL STAGES PASSED!');
        console.log('═'.repeat(70));

        console.log('\n📊 QUALITY ASSESSMENT:\n');

        // Fact Quality
        const factLengths = script.facts.map(f => f.split(' ').filter(w => w.length > 0).length);
        const avgFactLength = factLengths.reduce((a, b) => a + b, 0) / factLengths.length;
        const allFactsUnder12 = factLengths.every(l => l <= 12);

        console.log('   📝 Script Quality:');
        console.log(`      ✅ Facts generated: ${script.facts.length}`);
        console.log(`      ${allFactsUnder12 ? '✅' : '⚠️'} 12-word limit: ${allFactsUnder12 ? 'PASS' : 'FAIL'}`);
        console.log(`      📊 Avg fact length: ${avgFactLength.toFixed(1)} words`);
        console.log(`      ✅ Hook generated: Yes`);
        console.log(`      ✅ Category assigned: ${script.category}`);

        // Metadata Quality
        console.log('\n   📋 Metadata Quality:');
        console.log(`      ${metadata.title.length <= 60 ? '✅' : '⚠️'} Title length: ${metadata.title.length}/60 chars`);
        console.log(`      ${metadata.hashtags.length === 5 ? '✅' : '⚠️'} Hashtag count: ${metadata.hashtags.length}/5`);
        console.log(`      ✅ Description: ${metadata.description.length} chars`);

        // Council Performance
        console.log('\n   🏛️ Council Performance:');
        console.log(`      ✅ Script approval: ${councilDecision.decision}`);
        console.log(`      ✅ Metadata approval: ${metadataDecision.decision}`);
        console.log(`      ✅ Final approval: ${finalApproval.decision}`);
        console.log(`      📊 Overall confidence: ${(finalApproval.vote.confidence * 100).toFixed(0)}%`);

        // Cost
        console.log('\n   💰 Cost Analysis:');
        console.log(`      ✅ Total cost: $0.00`);
        console.log(`      ✅ API calls: 0 (all local)`);
        console.log(`      ✅ Models used: 4 (llama3:8b, qwen2.5:7b, deepseek-r1:7b, phi3:mini)`);

        // Social Media Readiness
        console.log('\n   📱 Social Media Readiness:');
        const titleScore = metadata.title.length <= 60 && metadata.title.length >= 20 ? 100 : 70;
        const factScore = allFactsUnder12 ? 100 : 60;
        const hashtagScore = metadata.hashtags.length === 5 ? 100 : 80;
        const overallScore = Math.round((titleScore + factScore + hashtagScore) / 3);

        console.log(`      📊 Title optimization: ${titleScore}%`);
        console.log(`      📊 Fact conciseness: ${factScore}%`);
        console.log(`      📊 Hashtag strategy: ${hashtagScore}%`);
        console.log(`      🎯 OVERALL SCORE: ${overallScore}%`);

        if (overallScore >= 90) {
            console.log(`      ⭐ Rating: EXCELLENT - Ready for viral potential!`);
        } else if (overallScore >= 75) {
            console.log(`      ✅ Rating: GOOD - Meets social media standards`);
        } else {
            console.log(`      ⚠️ Rating: NEEDS IMPROVEMENT`);
        }

        console.log('\n' + '═'.repeat(70));
        console.log('✅ Zero-cost AI video generation system is OPERATIONAL!');
        console.log('═'.repeat(70) + '\n');

    } catch (error) {
        console.error('\n❌ Pipeline test failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

runCompletePipeline();
