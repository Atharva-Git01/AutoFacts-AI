import fetch from 'node-fetch';

async function debugComfyUIAPI() {
    console.log('🔍 Debugging ComfyUI API\n');

    const baseURL = 'http://127.0.0.1:8188';

    try {
        // Test 1: Check system stats
        console.log('1. Testing system stats endpoint...');
        const statsRes = await fetch(`${baseURL}/system_stats`);
        const stats = await statsRes.json();
        console.log('✅ System stats:', JSON.stringify(stats, null, 2));

        // Test 2: Get object info to see available nodes
        console.log('\n2. Getting object info...');
        const objRes = await fetch(`${baseURL}/object_info`);
        const objInfo = await objRes.json();
        console.log('✅ Available node types:', Object.keys(objInfo).length);

        // Test 3: Simple workflow test
        console.log('\n3. Testing simple workflow...');

        const workflow = {
            "3": {
                "inputs": {
                    "seed": 123456,
                    "steps": 20,
                    "cfg": 7,
                    "sampler_name": "euler",
                    "scheduler": "normal",
                    "denoise": 1,
                    "model": ["4", 0],
                    "positive": ["6", 0],
                    "negative": ["7", 0],
                    "latent_image": ["5", 0]
                },
                "class_type": "KSampler"
            },
            "4": {
                "inputs": {
                    "ckpt_name": "v1-5-pruned-emaonly.safetensors"
                },
                "class_type": "CheckpointLoaderSimple"
            },
            "5": {
                "inputs": {
                    "width": 512,
                    "height": 512,
                    "batch_size": 1
                },
                "class_type": "EmptyLatentImage"
            },
            "6": {
                "inputs": {
                    "text": "a beautiful landscape",
                    "clip": ["4", 1]
                },
                "class_type": "CLIPTextEncode"
            },
            "7": {
                "inputs": {
                    "text": "text, watermark, low quality",
                    "clip": ["4", 1]
                },
                "class_type": "CLIPTextEncode"
            },
            "8": {
                "inputs": {
                    "samples": ["3", 0],
                    "vae": ["4", 2]
                },
                "class_type": "VAEDecode"
            },
            "9": {
                "inputs": {
                    "filename_prefix": "ComfyUI",
                    "images": ["8", 0]
                },
                "class_type": "SaveImage"
            }
        };

        console.log('Queuing prompt...');
        const queueRes = await fetch(`${baseURL}/prompt`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: workflow })
        });

        const queueData = await queueRes.json();
        console.log('✅ Prompt queued:', queueData);

        if (queueData.prompt_id) {
            const promptId = queueData.prompt_id;
            console.log(`\n4. Waiting for generation (prompt_id: ${promptId})...`);

            // Poll for completion
            let attempts = 0;
            const maxAttempts = 60;

            while (attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 2000));
                attempts++;

                const historyRes = await fetch(`${baseURL}/history/${promptId}`);
                const historyData = await historyRes.json();

                console.log(`   Attempt ${attempts}/${maxAttempts}...`);

                if (historyData[promptId]) {
                    console.log('\n✅ Generation complete!');
                    console.log('History data:', JSON.stringify(historyData[promptId], null, 2));

                    const outputs = historyData[promptId].outputs;
                    for (const nodeId in outputs) {
                        if (outputs[nodeId].images && outputs[nodeId].images.length > 0) {
                            const imageInfo = outputs[nodeId].images[0];
                            console.log('\n✅ Image generated:', imageInfo);
                            console.log(`   Filename: ${imageInfo.filename}`);
                            console.log(`   Subfolder: ${imageInfo.subfolder || 'none'}`);
                            console.log(`   Type: ${imageInfo.type}`);

                            const imageUrl = `${baseURL}/view?filename=${imageInfo.filename}&subfolder=${imageInfo.subfolder || ''}&type=${imageInfo.type}`;
                            console.log(`   URL: ${imageUrl}`);
                        }
                    }

                    return;
                }
            }

            console.log('\n❌ Timeout waiting for generation');
        }

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('Stack:', error.stack);
    }
}

debugComfyUIAPI();
