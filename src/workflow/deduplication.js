import fs from 'fs/promises';
import path from 'path';

/**
 * Topic Deduplication Module
 * Prevents using the same topic within 7 days
 */
class Deduplication {
    constructor() {
        this.topicHistoryFile = path.join(process.cwd(), 'data', 'topic-history.template.json');
        this.dedupDays = parseInt(process.env.TOPIC_DEDUP_DAYS || '7');
    }

    /**
     * Filter out recently used topics
     * @param {Array} topics - List of topics to check
     * @returns {Promise<Array>} Filtered topics
     */
    async filterDuplicates(topics) {
        console.log('\n🔄 STEP 2: Topic Deduplication');
        console.log(`Checking against ${this.dedupDays}-day history...`);

        try {
            const history = await this._loadHistory();
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - this.dedupDays);

            // Get recently used topics
            const recentTopics = history.topics
                .filter(t => new Date(t.used_at) > cutoffDate)
                .map(t => t.topic.toLowerCase());

            console.log(`   Recent topics in history: ${recentTopics.length}`);

            // Filter out duplicates
            const uniqueTopics = topics.filter(topic => {
                const isDuplicate = recentTopics.includes(topic.topic.toLowerCase());
                if (isDuplicate) {
                    console.log(`   ✗ Skipping duplicate: ${topic.topic}`);
                }
                return !isDuplicate;
            });

            console.log(`\n📊 Unique Topics: ${uniqueTopics.length}/${topics.length}`);

            return uniqueTopics;
        } catch (error) {
            console.error('❌ Deduplication Error:', error.message);
            // On error, return all topics to avoid blocking workflow
            return topics;
        }
    }

    /**
     * Load topic history
     * @private
     */
    async _loadHistory() {
        try {
            const content = await fs.readFile(this.topicHistoryFile, 'utf-8');
            return JSON.parse(content);
        } catch (error) {
            return { topics: [], last_updated: null };
        }
    }

    /**
     * Clean old topics from history (older than dedup window)
     */
    async cleanOldTopics() {
        try {
            const history = await this._loadHistory();
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - this.dedupDays);

            const recentTopics = history.topics.filter(t =>
                new Date(t.used_at) > cutoffDate
            );

            const cleaned = {
                topics: recentTopics,
                last_updated: new Date().toISOString()
            };

            await fs.writeFile(this.topicHistoryFile, JSON.stringify(cleaned, null, 2));

            console.log(`🧹 Cleaned ${history.topics.length - recentTopics.length} old topics from history`);
        } catch (error) {
            console.warn('Failed to clean old topics:', error.message);
        }
    }
}

export default Deduplication;
