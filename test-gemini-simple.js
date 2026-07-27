import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

console.log('Testing Gemini API directly...\n');

const apiKey = process.env.GOOGLE_AI_API_KEY;
console.log(`API Key configured: ${apiKey ? 'Yes' : 'No'}`);

if (!apiKey) {
    console.error('No API key found!');
    process.exit(1);
}

try {
    const genAI = new GoogleGenerativeAI(apiKey);

    // Try different model names
    const models = ['gemini-pro', 'gemini-1.5-pro', 'gemini-1.5-flash'];

    for (const modelName of models) {
        console.log(`\nTrying model: ${modelName}`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent('Say "Hello"');
            const response = await result.response;
            const text = response.text();
            console.log(`✅ ${modelName} works! Response: ${text}`);
            break;
        } catch (error) {
            console.log(`❌ ${modelName} failed: ${error.message}`);
        }
    }
} catch (error) {
    console.error('Error:', error.message);
    console.error('Full error:', error);
}
