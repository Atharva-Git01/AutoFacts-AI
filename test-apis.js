import 'dotenv/config';
import ChatGPTClient from './src/llm/chatgpt-client.js';
import GeminiClient from './src/llm/gemini-client.js';
import PerplexityClient from './src/llm/perplexity-client.js';

console.log('🧪 Testing API Connections...\n');

// Test 1: Check API keys are loaded
console.log('1️⃣ Checking API Keys:');
console.log(`   OpenAI: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
console.log(`   Google AI: ${process.env.GOOGLE_AI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
console.log(`   Perplexity: ${process.env.PERPLEXITY_API_KEY ? '✅ Configured' : '❌ Missing'}`);
console.log(`   YouTube: ${process.env.YOUTUBE_API_KEY ? '✅ Configured' : '⏳ Optional (not needed yet)'}\n`);

// Test 2: Test Perplexity (Trend Discovery)
console.log('2️⃣ Testing Perplexity API...');
try {
    const perplexity = new PerplexityClient();
    const testTopic = await perplexity.validateTopic('The psychology of first impressions');
    console.log(`   ✅ Perplexity API working`);
    console.log(`   Response: ${JSON.stringify(testTopic, null, 2)}\n`);
} catch (error) {
    console.error(`   ❌ Perplexity API failed: ${error.message}\n`);
}

// Test 3: Test ChatGPT (Script Generation)
console.log('3️⃣ Testing ChatGPT API...');
try {
    const chatgpt = new ChatGPTClient();
    const testScript = await chatgpt.generateScript('Space facts about black holes', 2);
    console.log(`   ✅ ChatGPT API working`);
    console.log(`   Generated ${testScript.facts.length} facts\n`);
} catch (error) {
    console.error(`   ❌ ChatGPT API failed: ${error.message}\n`);
}

// Test 4: Test Gemini (Quality Control)
console.log('4️⃣ Testing Gemini API...');
try {
    const gemini = new GeminiClient();
    const testValidation = await gemini.validateScript({
        topic: 'Test topic',
        category: 'space_facts',
        facts: ['Black holes bend spacetime around them.', 'Light cannot escape a black hole.'],
        hook: 'Did you know about black holes?'
    });
    console.log(`   ✅ Gemini API working`);
    console.log(`   Decision: ${testValidation.decision}\n`);
} catch (error) {
    console.error(`   ❌ Gemini API failed: ${error.message}\n`);
}

console.log('✅ API Connection Test Complete!');
