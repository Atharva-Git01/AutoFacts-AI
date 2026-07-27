import MainWorkflow from './src/workflow/main.js';

console.log('🧪 Testing Full Workflow with Manual Topic\n');

// Create workflow instance
const workflow = new MainWorkflow();

// Override trend discovery to use manual topic (bypass Perplexity)
workflow.trendDiscovery.discoverTrends = async () => {
    console.log('📝 Using manual topic (bypassing Perplexity)...');
    return [{
        topic: 'Black holes warp spacetime',
        category: 'space_facts',
        source: 'manual',
        discovered_at: new Date().toISOString()
    }];
};

// Run workflow
workflow.execute()
    .then((result) => {
        console.log('\n✅ WORKFLOW TEST COMPLETE!');
        console.log(`Status: ${result.status}`);
        if (result.output) {
            console.log(`Video: ${result.output.video}`);
            console.log(`Title: ${result.output.title}`);
        }
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ WORKFLOW TEST FAILED:', error.message);
        console.error(error.stack);
        process.exit(1);
    });
