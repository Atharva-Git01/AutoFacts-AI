import axios from 'axios';
import fs from 'fs/promises';

/**
 * Stable Diffusion Client
 * Interfaces with AUTOMATIC1111 WebUI API for image generation
 */
class StableDiffusionClient {
    constructor() {
        this.baseURL = process.env.SD_API_URL || 'http://127.0.0.1:7860';
        this.defaultModel = process.env.SD_MODEL || 'dreamshaper-xl';
        this.timeout = parseInt(process.env.SD_TIMEOUT || '120000'); // 2 minutes
    }

    /**
     * Check if SD WebUI is running and accessible
     */
    async healthCheck() {
        try {
            const response = await axios.get(`${this.baseURL}/sdapi/v1/sd-models`, {
                timeout: 5000
            });
            return {
                available: true,
                models: response.data.length,
                modelNames: response.data.map(m => m.title)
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
     * @param {string} prompt - Text description of desired image
     * @param {string} category - Content category for style guidance
     * @param {Object} options - Additional generation options
     * @returns {Promise<string>} Base64 encoded image
     */
    async generateImage(prompt, category, options = {}) {
        const categoryStyles = this._getCategoryStyle(category);

        const fullPrompt = `${prompt}, ${categoryStyles.positive}`;
        const negativePrompt = `${categoryStyles.negative}, ${options.negativePrompt || ''}`;

        const payload = {
            prompt: fullPrompt,
            negative_prompt: negativePrompt,
            steps: options.steps || 20,
            width: options.width || 1080,
            height: options.height || 1920,
            cfg_scale: options.cfgScale || 7,
            sampler_name: options.sampler || 'DPM++ 2M Karras',
            seed: options.seed || -1,
            batch_size: 1,
            n_iter: 1
        };

        try {
            console.log(`   Generating image: "${prompt.substring(0, 50)}..."`);

            const response = await axios.post(
                `${this.baseURL}/sdapi/v1/txt2img`,
                payload,
                { timeout: this.timeout }
            );

            if (!response.data.images || response.data.images.length === 0) {
                throw new Error('No images generated');
            }

            return response.data.images[0]; // Base64 encoded PNG
        } catch (error) {
            console.error('SD Generation Error:', error.message);
            throw new Error(`Failed to generate image: ${error.message}`);
        }
    }

    /**
     * Generate multiple images for a video script
     * @param {Object} script - Video script with facts
     * @returns {Promise<Array>} Array of base64 images
     */
    async generateImagesForScript(script) {
        const images = [];

        console.log(`\n🎨 Generating ${script.facts.length} images with Stable Diffusion...`);

        for (let i = 0; i < script.facts.length; i++) {
            const fact = script.facts[i];
            const prompt = this._buildPromptFromFact(fact, script.topic, script.category);

            console.log(`\n   Image ${i + 1}/${script.facts.length}:`);
            const imageBase64 = await this.generateImage(prompt, script.category);

            images.push({
                index: i,
                fact: fact,
                prompt: prompt,
                imageBase64: imageBase64
            });

            console.log(`   ✅ Generated successfully`);
        }

        return images;
    }

    /**
     * Save base64 image to file
     * @param {string} imageBase64 - Base64 encoded image
     * @param {string} outputPath - Where to save the image
     */
    async saveImage(imageBase64, outputPath) {
        const imageBuffer = Buffer.from(imageBase64, 'base64');
        await fs.writeFile(outputPath, imageBuffer);
        return outputPath;
    }

    /**
     * Get category-specific style prompts
     * @private
     */
    _getCategoryStyle(category) {
        const styles = {
            space_facts: {
                positive: 'cosmic nebula, swirling galaxies, stars, deep space, 8k, photorealistic, NASA quality, vibrant colors',
                negative: 'text, watermark, signature, people, faces, low quality, blurry, cartoon'
            },
            brain_facts: {
                positive: 'abstract neural network, brain synapses, colorful connections, scientific illustration, detailed, glowing',
                negative: 'text, watermark, realistic brain, medical imagery, people, faces, low quality'
            },
            psychology: {
                positive: 'abstract mind concept, colorful, artistic, surreal, thought visualization, creative, detailed',
                negative: 'text, watermark, people, faces, realistic, medical, low quality'
            },
            history: {
                positive: 'historical scene, vintage photograph style, sepia tone, detailed, archival quality, atmospheric',
                negative: 'text, watermark, modern elements, people faces, low quality, cartoon'
            },
            animals: {
                positive: 'wildlife photography, natural habitat, national geographic style, detailed, 8k, photorealistic',
                negative: 'text, watermark, cartoon, low quality, people, unnatural colors'
            }
        };

        return styles[category] || {
            positive: 'abstract, colorful, high quality, detailed, 8k',
            negative: 'text, watermark, people, faces, low quality, blurry'
        };
    }

    /**
     * Build image prompt from fact
     * @private
     */
    _buildPromptFromFact(fact, topic, category) {
        // Extract key visual elements from fact
        // Example: "Black holes bend spacetime" → "black hole warping space and time visualization"

        const factLower = fact.toLowerCase();

        // Simple prompt building - can be enhanced with NLP
        if (category === 'space_facts') {
            if (factLower.includes('black hole')) {
                return 'massive black hole in deep space, event horizon, gravitational lensing, accretion disk';
            }
            if (factLower.includes('star') || factLower.includes('sun')) {
                return 'brilliant star in space, solar flares, cosmic energy, nebula background';
            }
            if (factLower.includes('planet')) {
                return 'alien planet in space, rings, moons, cosmic landscape';
            }
        }

        if (category === 'animals') {
            // Extract animal name if present
            const animals = ['lion', 'tiger', 'elephant', 'whale', 'dolphin', 'eagle', 'shark'];
            for (const animal of animals) {
                if (factLower.includes(animal)) {
                    return `${animal} in natural habitat, wildlife photography, majestic`;
                }
            }
        }

        // Fallback: use topic + category style
        return `${topic} visualization, ${category.replace('_', ' ')} concept`;
    }
}

export default StableDiffusionClient;
