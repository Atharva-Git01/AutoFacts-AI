import axios from 'axios';
import 'dotenv/config';

console.log('Testing Perplexity API directly...\n');

const apiKey = process.env.PERPLEXITY_API_KEY;
console.log(`API Key configured: ${apiKey ? 'Yes (length: ' + apiKey.length + ')' : 'No'}`);

if (!apiKey) {
    console.error('No API key found!');
    process.exit(1);
}

const models = [
    'llama-3.1-sonar-small-128k-online',
    'llama-3.1-sonar-large-128k-online',
    'llama-3.1-sonar-huge-128k-online',
    'sonar-pro',
    'sonar'
];

for (const model of models) {
    console.log(`\nTrying model: ${model}`);
    try {
        const response = await axios.post(
            'https://api.perplexity.ai/chat/completions',
            {
                model: model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful assistant.'
                    },
                    {
                        role: 'user',
                        content: 'Say "Hello"'
                    }
                ],
                temperature: 0.5,
                max_tokens: 50
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log(`✅ ${model} works!`);
        console.log(`Response: ${response.data.choices[0].message.content}`);
        break;
    } catch (error) {
        console.log(`❌ ${model} failed: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    }
}
