import 'dotenv/config';
import ChatGPTClient from './src/llm/chatgpt-client.js';
import LLMCouncil from './src/llm/council.js';
import PerplexityClient from './src/llm/perplexity-client.js';

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║           AUTOFACTS AI - WORKFLOW TEST SUITE                  ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

let testsPassed = 0;
let testsFailed = 0;

// Test 1: API Keys Configuration
console.log('📋 TEST 1: API Keys Configuration');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const apiKeys = {
    'OpenAI (ChatGPT)': process.env.OPENAI_API_KEY,
    'Google AI (Gemini)': process.env.GOOGLE_AI_API_KEY,
    'Perplexity': process.env.PERPLEXITY_API_KEY,
    'YouTube (Optional)': process.env.YOUTUBE_API_KEY
};

for (const [name, key] of Object.entries(apiKeys)) {
    if (key && key !== 'your_openai_api_key_here' && key !== 'your_google_ai_api_key_here' && key !== 'your_perplexity_api_key_here' && key !== 'your_youtube_api_key_here') {
        console.log(`✅ ${name}: Configured (${key.substring(0, 10)}...)`);
        testsPassed++;
    } else if (name === 'YouTube (Optional)') {
        console.log(`⏳ ${name}: Not configured (OK for now)`);
    } else {
        console.log(`❌ ${name}: Missing or placeholder`);
        testsFailed++;
    }
}

console.log('\n');

// Test 2: Perplexity API - Trend Discovery
console.log('📋 TEST 2: Perplexity API - Trend Discovery');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

try {
    const perplexity = new PerplexityClient();
    console.log('⏳ Discovering trending topics...');

    const trendsResult = await perplexity.discoverTrends();

    if (trendsResult.trends && trendsResult.trends.length > 0) {
        console.log(`✅ Found ${trendsResult.trends.length} trending topics`);
        console.log(`   Sample: "${trendsResult.trends[0].topic}"`);
        console.log(`   Category: ${trendsResult.trends[0].category}`);
        testsPassed++;
    } else {
        console.log('❌ No trends returned');
        testsFailed++;
    }
} catch (error) {
    console.log(`❌ Perplexity API failed: ${error.message}`);
    testsFailed++;
}

console.log('\n');

// Test 3: ChatGPT API - Script Generation
console.log('📋 TEST 3: ChatGPT API - Script Generation');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

try {
    const chatgpt = new ChatGPTClient();
    console.log('⏳ Generating test script...');

    const script = await chatgpt.generateScript('The speed of light in space', 2);

    if (script.facts && script.facts.length > 0) {
        console.log(`✅ Generated ${script.facts.length} facts`);
        console.log(`   Fact 1: "${script.facts[0]}"`);
        console.log(`   Hook: "${script.hook}"`);

        // Check word count
        const wordCount = script.facts[0].split(' ').length;
        if (wordCount <= 12) {
            console.log(`✅ Word count check passed (${wordCount} words)`);
            testsPassed++;
        } else {
            console.log(`❌ Word count exceeded (${wordCount} > 12 words)`);
            testsFailed++;
        }
    } else {
        console.log('❌ No facts generated');
        testsFailed++;
    }
} catch (error) {
    console.log(`❌ ChatGPT API failed: ${error.message}`);
    testsFailed++;
}

console.log('\n');

// Test 4: Perplexity API - Fact Validation
console.log('📋 TEST 4: Perplexity API - Fact Validation');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

try {
    const perplexity = new PerplexityClient();
    console.log('⏳ Validating test facts...');

    const testFacts = [
        'Light travels at 299,792 kilometers per second in vacuum.',
        'The speed of light is constant in all reference frames.'
    ];

    const validation = await perplexity.validateFacts(testFacts, 'Speed of light');

    if (validation.overall_confidence !== undefined) {
        console.log(`✅ Fact validation completed`);
        console.log(`   Confidence: ${(validation.overall_confidence * 100).toFixed(1)}%`);
        console.log(`   Decision: ${validation.overall_confidence > 0.7 ? 'APPROVE' : 'REJECT'}`);
        testsPassed++;
    } else {
        console.log('❌ Invalid validation response');
        testsFailed++;
    }
} catch (error) {
    console.log(`❌ Fact validation failed: ${error.message}`);
    testsFailed++;
}

console.log('\n');

// Test 5: LLM Council - Integration Test
console.log('📋 TEST 5: LLM Council - Script Validation');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

try {
    const council = new LLMCouncil();
    console.log('⏳ Testing LLM Council validation...');

    const testScript = {
        topic: 'Black holes in space',
        category: 'space_facts',
        facts: [
            'Black holes have gravity so strong light cannot escape.',
            'The event horizon marks the point of no return.'
        ],
        hook: 'Ever wondered what happens inside a black hole?'
    };

    const councilDecision = await council.validateScript(testScript);

    if (councilDecision.decision) {
        console.log(`✅ LLM Council validation completed`);
        console.log(`   Decision: ${councilDecision.decision}`);
        console.log(`   Approvals: ${councilDecision.approvals}/${councilDecision.totalVotes}`);
        console.log(`   Gemini Available: ${councilDecision.geminiAvailable ? 'Yes' : 'No (using fallback)'}`);

        if (councilDecision.decision === 'APPROVED') {
            testsPassed++;
        } else {
            console.log(`   ⚠️  Script was rejected, but council is working`);
            testsPassed++;
        }
    } else {
        console.log('❌ Invalid council response');
        testsFailed++;
    }
} catch (error) {
    console.log(`❌ LLM Council failed: ${error.message}`);
    testsFailed++;
}

console.log('\n');

// Test 6: ChatGPT API - Metadata Generation
console.log('📋 TEST 6: ChatGPT API - Metadata Generation');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

try {
    const chatgpt = new ChatGPTClient();
    console.log('⏳ Generating test metadata...');

    const testScript = {
        topic: 'Ocean depths',
        category: 'animals',
        facts: ['The Mariana Trench is the deepest ocean point.', 'It reaches nearly 11 kilometers deep.']
    };

    const metadata = await chatgpt.generateMetadata(testScript);

    if (metadata.title && metadata.description && metadata.hashtags) {
        console.log(`✅ Metadata generated successfully`);
        console.log(`   Title: "${metadata.title}"`);
        console.log(`   Hashtags: ${metadata.hashtags.join(', ')}`);
        console.log(`   Hashtag count: ${metadata.hashtags.length}/5`);

        if (metadata.hashtags.length <= 5) {
            testsPassed++;
        } else {
            console.log(`   ❌ Too many hashtags (${metadata.hashtags.length} > 5)`);
            testsFailed++;
        }
    } else {
        console.log('❌ Incomplete metadata');
        testsFailed++;
    }
} catch (error) {
    console.log(`❌ Metadata generation failed: ${error.message}`);
    testsFailed++;
}

console.log('\n');

// Final Summary
console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS SUMMARY                      ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

const totalTests = testsPassed + testsFailed;
const successRate = ((testsPassed / totalTests) * 100).toFixed(1);

console.log(`Total Tests: ${totalTests}`);
console.log(`✅ Passed: ${testsPassed}`);
console.log(`❌ Failed: ${testsFailed}`);
console.log(`Success Rate: ${successRate}%\n`);

if (testsFailed === 0) {
    console.log('🎉 ALL TESTS PASSED! Your workflow is ready to generate videos!\n');
    console.log('Next steps:');
    console.log('1. Run: npm run workflow');
    console.log('2. Check output/videos/ for generated video');
    console.log('3. Check output/upload-instructions/ for upload guide\n');
} else if (testsPassed >= totalTests * 0.7) {
    console.log('⚠️  MOST TESTS PASSED - Workflow should work with minor issues\n');
    console.log('You can proceed with: npm run workflow\n');
} else {
    console.log('❌ MULTIPLE FAILURES - Please fix API configuration\n');
    console.log('Check:');
    console.log('1. API keys in .env file');
    console.log('2. API key validity (not expired)');
    console.log('3. API quotas/limits\n');
}

process.exit(testsFailed > 0 ? 1 : 0);
