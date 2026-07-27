import 'dotenv/config';
import fs from 'fs/promises';
import LLMCouncil from './src/llm/council.js';
import LlamaClient from './src/llm/llama-client.js';

console.log('Testing complete pipeline...\n');

async function test() {
    const results = {
        timestamp: new Date().toISOString(),
        topic: 'Black holes warp spacetime',
        stages: []
    };

    try {
        const llama = new LlamaClient();
        const council = new LLMCouncil();

        // Stage 1: Script Generation
        console.log('1. Generating script...');
        const script = await llama.generateScript(results.topic, 2);
        results.stages.push({
            stage: 'script_generation',
            status: 'success',
            data: script
        });
        console.log('   ✅ Script generated');

        // Stage 2: Council Validation
        console.log('2. Council validating script...');
        const councilDecision = await council.validateScript(script);
        results.stages.push({
            stage: 'script_validation',
            status: councilDecision.decision,
            data: councilDecision
        });
        console.log(`   ✅ Council decision: ${councilDecision.decision}`);

        if (councilDecision.decision !== 'APPROVED') {
            throw new Error('Script rejected');
        }

        // Stage 3: Metadata Generation
        console.log('3. Generating metadata...');
        const metadata = await llama.generateMetadata(script);
        results.stages.push({
            stage: 'metadata_generation',
            status: 'success',
            data: metadata
        });
        console.log('   ✅ Metadata generated');

        // Stage 4: Metadata Validation
        console.log('4. Council validating metadata...');
        const metadataDecision = await council.validateMetadata(metadata, script);
        results.stages.push({
            stage: 'metadata_validation',
            status: metadataDecision.decision,
            data: metadataDecision
        });
        console.log(`   ✅ Council decision: ${metadataDecision.decision}`);

        if (metadataDecision.decision !== 'APPROVED') {
            throw new Error('Metadata rejected');
        }

        // Stage 5: Final Approval
        console.log('5. Final approval...');
        const finalApproval = await council.finalApproval({ script, metadata });
        results.stages.push({
            stage: 'final_approval',
            status: finalApproval.decision,
            data: finalApproval
        });
        console.log(`   ✅ Final decision: ${finalApproval.decision}`);

        results.overall_status = 'SUCCESS';

        // Save results
        await fs.writeFile('test-results.json', JSON.stringify(results, null, 2));
        console.log('\n✅ ALL STAGES PASSED!');
        console.log('Results saved to test-results.json\n');

    } catch (error) {
        results.overall_status = 'FAILED';
        results.error = error.message;
        await fs.writeFile('test-results.json', JSON.stringify(results, null, 2));
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

test();
