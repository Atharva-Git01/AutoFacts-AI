import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs/promises';
import path from 'path';

/**
 * Analytics Tracker
 * Tracks video performance metrics and monetization progress
 */
class AnalyticsTracker {
    constructor() {
        this.analyticsFile = path.join(process.cwd(), 'data', 'analytics.template.json');
        this.csvFile = path.join(process.cwd(), 'data', 'analytics.csv');
    }

    /**
     * Add video analytics entry
     * @param {Object} videoData - Video information and metrics
     */
    async trackVideo(videoData) {
        console.log('\n📊 STEP 9: Analytics Tracking');
        console.log(`   Video: ${videoData.filename}`);

        try {
            const analytics = await this._loadAnalytics();

            const entry = {
                video_id: videoData.video_id || `video_${Date.now()}`,
                filename: videoData.filename,
                title: videoData.title,
                upload_date: videoData.upload_date || new Date().toISOString(),
                category: videoData.category,
                duration: videoData.duration,

                // Metrics (will be updated manually or via YouTube API)
                views: videoData.views || 0,
                likes: videoData.likes || 0,
                comments: videoData.comments || 0,
                shares: videoData.shares || 0,
                watch_time_seconds: videoData.watch_time_seconds || 0,
                retention_rate: videoData.retention_rate || 0,
                subscribers_gained: videoData.subscribers_gained || 0,

                // Metadata
                created_at: new Date().toISOString(),
                last_updated: new Date().toISOString()
            };

            analytics.videos.push(entry);
            analytics.last_updated = new Date().toISOString();

            await fs.writeFile(this.analyticsFile, JSON.stringify(analytics, null, 2));

            // Also save to CSV for easy analysis
            await this._saveToCsv(entry);

            console.log('✅ Analytics tracked');

            return entry;
        } catch (error) {
            console.error('❌ Analytics Tracking Error:', error.message);
            throw error;
        }
    }

    /**
     * Update video metrics
     * @param {string} videoId - Video identifier
     * @param {Object} metrics - Updated metrics
     */
    async updateMetrics(videoId, metrics) {
        try {
            const analytics = await this._loadAnalytics();

            const videoIndex = analytics.videos.findIndex(v => v.video_id === videoId);

            if (videoIndex === -1) {
                throw new Error(`Video ${videoId} not found in analytics`);
            }

            analytics.videos[videoIndex] = {
                ...analytics.videos[videoIndex],
                ...metrics,
                last_updated: new Date().toISOString()
            };

            analytics.last_updated = new Date().toISOString();

            await fs.writeFile(this.analyticsFile, JSON.stringify(analytics, null, 2));

            console.log(`✅ Updated metrics for ${videoId}`);

            return analytics.videos[videoIndex];
        } catch (error) {
            console.error('❌ Metrics Update Error:', error.message);
            throw error;
        }
    }

    /**
     * Get analytics summary
     * @returns {Promise<Object>} Analytics summary
     */
    async getSummary() {
        try {
            const analytics = await this._loadAnalytics();

            const totalVideos = analytics.videos.length;
            const totalViews = analytics.videos.reduce((sum, v) => sum + (v.views || 0), 0);
            const totalLikes = analytics.videos.reduce((sum, v) => sum + (v.likes || 0), 0);
            const totalSubscribers = analytics.videos.reduce((sum, v) => sum + (v.subscribers_gained || 0), 0);

            const avgViews = totalVideos > 0 ? Math.round(totalViews / totalVideos) : 0;
            const avgRetention = totalVideos > 0
                ? (analytics.videos.reduce((sum, v) => sum + (v.retention_rate || 0), 0) / totalVideos).toFixed(1)
                : 0;

            return {
                totalVideos,
                totalViews,
                totalLikes,
                totalSubscribers,
                avgViews,
                avgRetention,
                lastUpdated: analytics.last_updated
            };
        } catch (error) {
            console.error('❌ Failed to get analytics summary:', error.message);
            return null;
        }
    }

    /**
     * Get monetization progress
     * @returns {Promise<Object>} Monetization progress
     */
    async getMonetizationProgress() {
        try {
            const summary = await this.getSummary();

            const requirements = {
                subscribers: 1000,
                shortsViews: 10000000 // 10 million in 90 days
            };

            const subscribersProgress = (summary.totalSubscribers / requirements.subscribers) * 100;
            const viewsProgress = (summary.totalViews / requirements.shortsViews) * 100;

            return {
                subscribers: {
                    current: summary.totalSubscribers,
                    required: requirements.subscribers,
                    progress: Math.min(100, subscribersProgress).toFixed(1),
                    remaining: Math.max(0, requirements.subscribers - summary.totalSubscribers)
                },
                views: {
                    current: summary.totalViews,
                    required: requirements.shortsViews,
                    progress: Math.min(100, viewsProgress).toFixed(1),
                    remaining: Math.max(0, requirements.shortsViews - summary.totalViews)
                },
                eligible: summary.totalSubscribers >= requirements.subscribers &&
                    summary.totalViews >= requirements.shortsViews
            };
        } catch (error) {
            console.error('❌ Failed to get monetization progress:', error.message);
            return null;
        }
    }

    /**
     * Generate analytics report
     * @returns {Promise<string>} Report text
     */
    async generateReport() {
        try {
            const summary = await this.getSummary();
            const monetization = await this.getMonetizationProgress();

            const report = `
╔════════════════════════════════════════════════════════════════╗
║                    AUTOFACTS AI - ANALYTICS REPORT             ║
╚════════════════════════════════════════════════════════════════╝

CONTENT STATISTICS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total Videos:        ${summary.totalVideos}
Total Views:         ${summary.totalViews.toLocaleString()}
Total Likes:         ${summary.totalLikes.toLocaleString()}
Subscribers Gained:  ${summary.totalSubscribers.toLocaleString()}

Average Views/Video: ${summary.avgViews.toLocaleString()}
Average Retention:   ${summary.avgRetention}%

MONETIZATION PROGRESS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subscribers:  ${monetization.subscribers.current.toLocaleString()} / ${monetization.subscribers.required.toLocaleString()} (${monetization.subscribers.progress}%)
Views:        ${monetization.views.current.toLocaleString()} / ${monetization.views.required.toLocaleString()} (${monetization.views.progress}%)

Status: ${monetization.eligible ? '✅ ELIGIBLE FOR MONETIZATION!' : '⏳ In Progress'}

${!monetization.eligible ? `
Remaining:
- Subscribers: ${monetization.subscribers.remaining.toLocaleString()}
- Views: ${monetization.views.remaining.toLocaleString()}
` : ''}

Last Updated: ${summary.lastUpdated}
`;

            return report;
        } catch (error) {
            console.error('❌ Failed to generate report:', error.message);
            return 'Error generating report';
        }
    }

    /**
     * Load analytics from file
     * @private
     */
    async _loadAnalytics() {
        try {
            const content = await fs.readFile(this.analyticsFile, 'utf-8');
            return JSON.parse(content);
        } catch (error) {
            return { videos: [], last_updated: null };
        }
    }

    /**
     * Save entry to CSV
     * @private
     */
    async _saveToCsv(entry) {
        try {
            const csvWriter = createObjectCsvWriter({
                path: this.csvFile,
                header: [
                    { id: 'video_id', title: 'Video ID' },
                    { id: 'filename', title: 'Filename' },
                    { id: 'title', title: 'Title' },
                    { id: 'upload_date', title: 'Upload Date' },
                    { id: 'category', title: 'Category' },
                    { id: 'views', title: 'Views' },
                    { id: 'likes', title: 'Likes' },
                    { id: 'retention_rate', title: 'Retention %' },
                    { id: 'subscribers_gained', title: 'Subscribers Gained' }
                ],
                append: true
            });

            await csvWriter.writeRecords([entry]);
        } catch (error) {
            console.warn('Failed to save to CSV:', error.message);
        }
    }
}

export default AnalyticsTracker;
