import axios from 'axios';
import fs from 'fs/promises';

/**
 * ComfyUI Client
 * Cleaner, more reliable alternative to AUTOMATIC1111 for production
 */
class ComfyUIClient {
    constructor() {
        this.baseURL = process.env.COMFY_API_URL || 'http://127.0.0.1:8188';
        this.timeout = parseInt(process.env.COMFY_TIMEOUT || '120000');
    }

    /**
     * Check if ComfyUI is running
     */
    async healthCheck() {
        try {
            const response = await axios.get(`${this.baseURL}/system_stats`, {
                timeout: 5000
            });
            return {
                available: true,
                system: response.data
            };
        } catch (error) {
            return {
                available: false,
                error: error.message
            };
        }
    }

    /**
     * Generate image from text prompt
     * @param {string} prompt - Text description
     * @param {string} category - Content category
     * @param {Object} options - Generation options
     * @returns {Promise<Buffer>} Image buffer
     */
    async generateImage(prompt, category, options = {}) {
        const categoryStyles = this._getCategoryStyle(category);
        const fullPrompt = `${prompt}, ${categoryStyles.positive}`;
        const negativePrompt = categoryStyles.negative;

        // ComfyUI workflow for text-to-image
        const workflow = this._buildWorkflow(fullPrompt, negativePrompt, options);

        try {
            console.log(`   Generating: "${prompt.substring(0, 50)}..."`);

            // Queue the prompt
            const queueResponse = await axios.post(
                `${this.baseURL}/prompt`,
                { prompt: workflow },
                { timeout: this.timeout }
            );

            const promptId = queueResponse.data.prompt_id;

            // Wait for completion and get image
            const imageBuffer = await this._waitForImage(promptId);

            return imageBuffer;
        } catch (error) {
            console.error('ComfyUI Generation Error:', error.message);
            throw new Error(`Failed to generate image: ${error.message}`);
        }
    }

    /**
     * Generate multiple images for script
     */
    async generateImagesForScript(script) {
        const images = [];

        console.log(`\n🎨 Generating ${script.facts.length} images with ComfyUI...`);

        for (let i = 0; i < script.facts.length; i++) {
            const fact = script.facts[i];
            const prompt = this._buildPromptFromFact(fact, script.topic, script.category);

            console.log(`\n   Image ${i + 1}/${script.facts.length}:`);
            const imageBuffer = await this.generateImage(prompt, script.category);

            images.push({
                index: i,
                fact: fact,
                prompt: prompt,
                imageBuffer: imageBuffer
            });

            console.log(`   ✅ Generated successfully`);
        }

        return images;
    }

    /**
     * Save image buffer to file
     */
    async saveImage(imageBuffer, outputPath) {
        await fs.writeFile(outputPath, imageBuffer);
        return outputPath;
    }

    /**
     * Build ComfyUI workflow
     * @private
     */
    _buildWorkflow(prompt, negativePrompt, options = {}) {
        const seed = options.seed || Math.floor(Math.random() * 1000000);

        return {
            "3": {
                "inputs": {
                    "seed": seed,
                    "steps": options.steps || 20,
                    "cfg": options.cfgScale || 7,
                    "sampler_name": options.sampler || "euler",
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
                    "width": options.width || 1080,
                    "height": options.height || 1920,
                    "batch_size": 1
                },
                "class_type": "EmptyLatentImage"
            },
            "6": {
                "inputs": {
                    "text": prompt,
                    "clip": ["4", 1]
                },
                "class_type": "CLIPTextEncode"
            },
            "7": {
                "inputs": {
                    "text": negativePrompt,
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
    }

    /**
     * Wait for image generation to complete
     * @private
     */
    async _waitForImage(promptId) {
        const maxAttempts = 120; // 120 attempts = 4 minutes max
        let attempts = 0;

        while (attempts < maxAttempts) {
            try {
                // Check history
                const historyResponse = await axios.get(`${this.baseURL}/history/${promptId}`);

                if (historyResponse.data[promptId]) {
                    const outputs = historyResponse.data[promptId].outputs;

                    // Find the SaveImage node output
                    for (const nodeId in outputs) {
                        if (outputs[nodeId].images && outputs[nodeId].images.length > 0) {
                            const imageInfo = outputs[nodeId].images[0];
                            const imageUrl = `${this.baseURL}/view?filename=${imageInfo.filename}&subfolder=${imageInfo.subfolder || ''}&type=${imageInfo.type}`;

                            // Download the image
                            const imageResponse = await axios.get(imageUrl, {
                                responseType: 'arraybuffer'
                            });

                            return Buffer.from(imageResponse.data);
                        }
                    }
                }
            } catch (error) {
                // Continue waiting
            }

            await new Promise(resolve => setTimeout(resolve, 2000)); // Poll every 2 seconds
            attempts++;

            if (attempts % 10 === 0) {
                console.log(`   Still generating... (${attempts * 2}s elapsed)`);
            }
        }

        throw new Error('Image generation timeout');
    }

    /**
     * Get category-specific styles
     * @private
     */
    _getCategoryStyle(category) {
        const styles = {
            space_facts: {
                positive: 'cosmic nebula, swirling galaxies, stars, deep space, 8k, photorealistic, vibrant colors',
                negative: 'text, watermark, people, faces, low quality, blurry'
            },
            brain_facts: {
                positive: 'abstract neural network, synapses, colorful, scientific, glowing',
                negative: 'text, watermark, realistic brain, people, faces'
            },
            psychology: {
                positive: 'abstract mind concept, colorful, artistic, surreal, creative',
                negative: 'text, watermark, people, faces, realistic'
            },
            history: {
                positive: 'historical scene, vintage, sepia tone, detailed, atmospheric',
                negative: 'text, watermark, modern, people faces'
            },
            animals: {
                positive: 'wildlife photography, natural habitat, detailed, 8k, photorealistic',
                negative: 'text, watermark, cartoon, people'
            }
        };

        return styles[category] || {
            positive: 'high quality, detailed, 8k',
            negative: 'text, watermark, people, faces, low quality'
        };
    }

    /**
     * Build prompt from fact
     * @private
     */
    _buildPromptFromFact(fact, topic, category) {
        const factLower = fact.toLowerCase();

        if (category === 'space_facts') {
            if (factLower.includes('black hole')) {
                return 'massive black hole, event horizon, gravitational lensing, accretion disk, deep space';
            }
            if (factLower.includes('star') || factLower.includes('sun')) {
                return 'brilliant star, solar flares, cosmic energy, nebula background';
            }
            if (factLower.includes('planet')) {
                return 'alien planet, rings, moons, cosmic landscape';
            }
        }

        if (category === 'animals') {
            const animals = ['lion', 'tiger', 'elephant', 'whale', 'dolphin', 'eagle', 'shark'];
            for (const animal of animals) {
                if (factLower.includes(animal)) {
                    return `${animal} in natural habitat, wildlife photography, majestic`;
                }
            }
        }

        return `${topic} visualization, ${category.replace('_', ' ')}`;
    }
}

export default ComfyUIClient;
