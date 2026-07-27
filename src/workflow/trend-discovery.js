import fs from 'fs/promises';
import path from 'path';

/**
 * Trend Discovery Module
 * Uses Perplexity Premium to discover trending topics (optional for manual phase)
 */
class TrendDiscovery {
    constructor() {
        // Perplexity is optional during manual upload phase
        this.perplexityAvailable = !!process.env.PERPLEXITY_API_KEY;
        this.perplexity = null;

        this.topicHistoryFile = path.join(process.cwd(), 'data', 'topic-history.json');
    }

    /**
     * Initialize Perplexity client if available
     * @private
     */
    async _initPerplexity() {
        if (this.perplexityAvailable && !this.perplexity) {
            const module = await import('../llm/perplexity-client.js');
            this.perplexity = new module.default();
        }
    }

    /**
     * Discover and validate trending topics
     * @returns {Promise<Array>} List of validated topics
     */
    async discoverTrends() {
        console.log('\n🔍 STEP 1: Trend Discovery');
        console.log('Searching for trending topics...');

        try {
            // Initialize Perplexity if available
            await this._initPerplexity();

            if (!this.perplexity) {
                console.log('⚠️  Perplexity API not configured, using fallback topics');
                return this._getFallbackTopics();
            }

            // Get trends from Perplexity
            const trendData = await this.perplexity.discoverTrends();
            const trends = trendData.trends;

            console.log(`✅ Found ${trends.length} trending topics`);

            // Validate each topic
            const validatedTopics = [];
            for (const trend of trends) {
                console.log(`\n   Validating: ${trend.topic}`);

                const validation = await this.perplexity.validateTopic(trend.topic);

                if (validation.approved && validation.category_match !== 'BLOCKED') {
                    validatedTopics.push({
                        ...trend,
                        validation,
                        discovered_at: new Date().toISOString()
                    });
                    console.log(`   ✓ Approved (${validation.category_match})`);
                } else {
                    console.log(`   ✗ Rejected (${validation.reason})`);
                }
            }

            console.log(`\n📊 Validated Topics: ${validatedTopics.length}/${trends.length}`);

            return validatedTopics;
        } catch (error) {
            console.error('❌ Trend Discovery Error:', error.message);
            console.log('⚠️  Falling back to default topics');
            return this._getFallbackTopics();
        }
    }

    /**
     * Get fallback topics when Perplexity is not available
     * @private
     */
    _getFallbackTopics() {
        const fallbackTopics = [
            {
                topic: 'Black Holes',
                category: 'space_facts',
                reason: 'Fascinating cosmic phenomena',
                discovered_at: new Date().toISOString()
            },
            {
                topic: 'Human Brain',
                category: 'brain_facts',
                reason: 'Amazing organ capabilities',
                discovered_at: new Date().toISOString()
            },
            {
                topic: 'Ocean Depths',
                category: 'animals',
                reason: 'Mysterious deep sea creatures',
                discovered_at: new Date().toISOString()
            }
        ];

        console.log(`✅ Using ${fallbackTopics.length} fallback topics`);
        return fallbackTopics;
    }

    /**
     * Load topic history for deduplication
     * @private
     */
    async _loadTopicHistory() {
        try {
            const content = await fs.readFile(this.topicHistoryFile, 'utf-8');
            return JSON.parse(content);
        } catch (error) {
            // If file doesn't exist, return empty history
            return { topics: [], last_updated: null };
        }
    }

    /**
     * Save topic to history
     * @param {Object} topic - Topic to save
     */
    async saveTopicToHistory(topic) {
        try {
            const history = await this._loadTopicHistory();

            history.topics.push({
                topic: topic.topic,
                category: topic.category,
                used_at: new Date().toISOString()
            });

            history.last_updated = new Date().toISOString();

            await fs.writeFile(this.topicHistoryFile, JSON.stringify(history, null, 2));
        } catch (error) {
            console.warn('Failed to save topic history:', error.message);
        }
    }
}

export default TrendDiscovery;
