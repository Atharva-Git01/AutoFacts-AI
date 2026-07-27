import axios from 'axios';
import 'dotenv/config';

console.log('🔍 API Rate Limit Diagnostic Test\n');
console.log('Testing each API individually...\n');

// Test 1: OpenAI (ChatGPT)
console.log('1️⃣ Testing OpenAI API (ChatGPT 5.0 Go)...');
try {
    const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: 'Say "test"' }],
            max_tokens: 10
        },
        {
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            }
        }
    );
    console.log('✅ OpenAI API: WORKING');
    console.log(`   Response: ${response.data.choices[0].message.content}\n`);
} catch (error) {
    console.log('❌ OpenAI API: FAILED');
    console.log(`   Error: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    console.log(`   Code: ${error.response?.data?.error?.code || 'N/A'}`);
    if (error.response?.data?.error?.type === 'insufficient_quota') {
        console.log('   ⚠️  RATE LIMIT/QUOTA ISSUE - Check: https://platform.openai.com/usage\n');
    } else {
        console.log('');
    }
}

// Test 2: Perplexity
console.log('2️⃣ Testing Perplexity API (Premium)...');
try {
    const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
            model: 'sonar-pro',
            messages: [{ role: 'user', content: 'Say "test"' }],
            max_tokens: 10
        },
        {
            headers: {
                'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
                'Content-Type': 'application/json'
            }
        }
    );
    console.log('✅ Perplexity API: WORKING');
    console.log(`   Response: ${response.data.choices[0].message.content}\n`);
} catch (error) {
    console.log('❌ Perplexity API: FAILED');
    console.log(`   Error: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    console.log(`   Code: ${error.response?.data?.error?.code || 'N/A'}`);
    if (error.response?.status === 429) {
        console.log('   ⚠️  RATE LIMIT EXCEEDED - Wait a few minutes or check: https://www.perplexity.ai/settings/api\n');
    } else {
        console.log('');
    }
}

// Test 3: Google AI (Gemini)
console.log('3️⃣ Testing Google AI API (Gemini 3 Pro)...');
try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
    const result = await model.generateContent('Say "test"');
    const response = await result.response;
    const text = response.text();
    console.log('✅ Gemini API: WORKING');
    console.log(`   Response: ${text}\n`);
} catch (error) {
    console.log('❌ Gemini API: FAILED');
    console.log(`   Error: ${error.message}`);
    if (error.message.includes('429') || error.message.includes('quota')) {
        console.log('   ⚠️  RATE LIMIT/QUOTA ISSUE - Check: https://aistudio.google.com/app/apikey\n');
    } else if (error.message.includes('404')) {
        console.log('   ⚠️  MODEL NOT FOUND - This is a known issue, Gemini is optional in workflow\n');
    } else {
        console.log('');
    }
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('\n📊 SUMMARY:');
console.log('If all APIs show ✅ WORKING, your workflow is ready!');
console.log('If any show ❌ with rate limit, wait a few minutes and try again.');
console.log('\nTo run the actual workflow: npm run workflow\n');
