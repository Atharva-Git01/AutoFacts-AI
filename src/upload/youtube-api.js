import axios from 'axios';
import 'dotenv/config';

/**
 * YouTube API Integration
 * Handles automated uploads after manual warmup period (50 uploads)
 * 
 * NOTE: Requires YOUTUBE_API_KEY in .env
 * Get from: https://console.cloud.google.com/apis/credentials
 */
class YouTubeAPI {
    constructor() {
        this.apiKey = process.env.YOUTUBE_API_KEY;
        this.baseURL = 'https://www.googleapis.com/youtube/v3';

        if (!this.apiKey) {
            console.warn('⚠️  YOUTUBE_API_KEY not found in .env - automated uploads disabled');
            console.warn('   This is OK for manual upload phase (first 50 videos)');
            console.warn('   Add API key from: https://console.cloud.google.com/apis/credentials');
        }
    }

    /**
     * Check if API key is configured
     */
    isConfigured() {
        return !!this.apiKey;
    }

    /**
     * Upload video to YouTube Shorts
     * @param {Object} uploadData - Video file, metadata, etc.
     * @returns {Promise<Object>} Upload result
     */
    async uploadVideo(uploadData) {
        if (!this.isConfigured()) {
            throw new Error('YouTube API key not configured. Please add YOUTUBE_API_KEY to .env');
        }

        console.log('\n📤 Uploading to YouTube...');
        console.log(`   Title: ${uploadData.metadata.title}`);

        try {
            // Note: This is a simplified implementation
            // Full implementation requires OAuth2 authentication and multipart upload
            // For production, use the official YouTube Data API client library

            const videoData = {
                snippet: {
                    title: uploadData.metadata.title,
                    description: uploadData.metadata.description,
                    tags: uploadData.metadata.hashtags,
                    categoryId: '27', // Education category
                    defaultLanguage: 'en',
                    defaultAudioLanguage: 'en'
                },
                status: {
                    privacyStatus: 'public',
                    selfDeclaredMadeForKids: false,
                    embeddable: true,
                    publicStatsViewable: true
                }
            };

            // TODO: Implement actual video upload using OAuth2
            // This requires:
            // 1. OAuth2 client setup
            // 2. User authorization flow
            // 3. Multipart upload for video file
            // 4. Progress tracking

            console.log('⚠️  YouTube upload requires OAuth2 authentication');
            console.log('   For now, use manual upload process');
            console.log('   Full automation will be enabled after OAuth2 setup');

            return {
                status: 'pending_oauth_setup',
                message: 'Manual upload required - OAuth2 not configured',
                videoData
            };

        } catch (error) {
            console.error('❌ YouTube Upload Error:', error.message);
            throw error;
        }
    }

    /**
     * Get channel statistics
     * @param {string} channelId - YouTube channel ID
     * @returns {Promise<Object>} Channel stats
     */
    async getChannelStats(channelId) {
        if (!this.isConfigured()) {
            console.warn('YouTube API key not configured');
            return null;
        }

        try {
            const response = await axios.get(`${this.baseURL}/channels`, {
                params: {
                    part: 'statistics,snippet',
                    id: channelId,
                    key: this.apiKey
                }
            });

            const channel = response.data.items[0];

            return {
                subscriberCount: parseInt(channel.statistics.subscriberCount),
                viewCount: parseInt(channel.statistics.viewCount),
                videoCount: parseInt(channel.statistics.videoCount),
                title: channel.snippet.title,
                customUrl: channel.snippet.customUrl
            };
        } catch (error) {
            console.error('❌ Failed to get channel stats:', error.message);
            return null;
        }
    }

    /**
     * Check monetization eligibility
     * @param {Object} stats - Channel statistics
     * @returns {Object} Monetization status
     */
    checkMonetizationEligibility(stats) {
        const requirements = {
            subscribers: 1000,
            shortsViews: 10000000 // 10 million views in 90 days
        };

        const subscribersProgress = (stats.subscriberCount / requirements.subscribers) * 100;
        const viewsProgress = (stats.viewCount / requirements.shortsViews) * 100;

        const eligible = stats.subscriberCount >= requirements.subscribers &&
            stats.viewCount >= requirements.shortsViews;

        return {
            eligible,
            subscribersProgress: Math.min(100, subscribersProgress).toFixed(1),
            viewsProgress: Math.min(100, viewsProgress).toFixed(1),
            currentSubscribers: stats.subscriberCount,
            requiredSubscribers: requirements.subscribers,
            currentViews: stats.viewCount,
            requiredViews: requirements.shortsViews
        };
    }
}

export default YouTubeAPI;
