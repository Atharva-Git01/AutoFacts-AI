import { pathToFileURL } from 'node:url';
import AnalyticsTracker from '../analytics/tracker.js';

/**
 * Simple CLI tool to view analytics and monetization progress
 */
async function main() {
    const tracker = new AnalyticsTracker();

    console.log('\n📊 Generating Analytics Report...\n');

    try {
        // Get and display summary
        const summary = await tracker.getSummary();
        console.log('CONTENT STATISTICS');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Total Videos:        ${summary.totalVideos}`);
        console.log(`Total Views:         ${summary.totalViews.toLocaleString()}`);
        console.log(`Total Likes:         ${summary.totalLikes.toLocaleString()}`);
        console.log(`Subscribers Gained:  ${summary.totalSubscribers.toLocaleString()}`);
        console.log(`Average Views/Video: ${summary.avgViews.toLocaleString()}`);
        console.log(`Average Retention:   ${summary.avgRetention}%`);

        // Get and display monetization progress
        const monetization = await tracker.getMonetizationProgress();
        console.log('\nMONETIZATION PROGRESS');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Subscribers:  ${monetization.subscribers.current.toLocaleString()} / ${monetization.subscribers.required.toLocaleString()} (${monetization.subscribers.progress}%)`);
        console.log(`Views:        ${monetization.views.current.toLocaleString()} / ${monetization.views.required.toLocaleString()} (${monetization.views.progress}%)`);
        console.log(`\nStatus: ${monetization.eligible ? '✅ ELIGIBLE FOR MONETIZATION!' : '⏳ In Progress'}`);

        if (!monetization.eligible) {
            console.log('\nRemaining:');
            console.log(`- Subscribers: ${monetization.subscribers.remaining.toLocaleString()}`);
            console.log(`- Views: ${monetization.views.remaining.toLocaleString()}`);
        }

        console.log(`\nLast Updated: ${summary.lastUpdated || 'Never'}`);
        console.log('\n');

    } catch (error) {
        console.error('❌ Error generating report:', error.message);
        process.exit(1);
    }
}

// Run if executed directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main();
}

export default main;
