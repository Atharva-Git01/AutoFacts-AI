# AutoFacts AI 🤖🎬

**Automated YouTube Shorts Content Generation System with LLM Council Oversight**

Generate high-quality, factual YouTube Shorts content automatically using AI, optimized for fastest monetization.

---

## 🎯 Project Overview

AutoFacts AI is a **zero-cost, semi-automated** content creation system that:

- 🔍 Discovers trending topics using **Perplexity Premium**
- ✍️ Generates factual scripts with **ChatGPT 5.0 Go**
- ✅ Validates content through **LLM Council** (3-model consensus)
- 🎬 Creates 9:16 vertical videos with **FFmpeg**
- 📤 Prepares content for YouTube Shorts upload
- 📊 Tracks progress toward monetization

### LLM Council Architecture

The system uses a **3-model council** for quality control:

| Model | Role | Responsibilities |
|-------|------|------------------|
| **ChatGPT 5.0 Go** | Content Generator | Script generation, metadata creation |
| **Gemini 3 Pro** | Quality Control & Tie-Breaker | Fact safety, policy compliance, final approval |
| **Perplexity Premium** | Trend Analyst & Fact-Checker | Trend discovery, fact verification |

**Consensus Rules:**
- ✅ **APPROVED**: 2 out of 3 models approve
- ❌ **REJECTED**: 2 out of 3 models reject
- ⚖️ **Tie-Breaker**: Gemini 3 Pro decides

---

## 📋 Features

### Content Generation
- ✅ Trending topic discovery (real-time)
- ✅ 7-day topic deduplication
- ✅ 1-3 facts per video (max 12 words each)
- ✅ Anti-hallucination filters
- ✅ Category-based content (space, psychology, history, animals, brain facts)

### Quality Control
- ✅ LLM Council validation at 3 checkpoints
- ✅ Automatic regeneration (max 2 attempts)
- ✅ Manual review flagging
- ✅ Content policy enforcement

### Video Production
- ✅ 9:16 aspect ratio (1080x1920)
- ✅ 25-40 second duration
- ✅ Text overlays with fade effects
- ✅ Category-specific backgrounds
- ✅ Thumbnail generation

### Upload Management
- ✅ First 50 videos: **Manual upload** (with detailed instructions)
- ✅ After 50: **Automated upload** via YouTube API
- ✅ Upload tracking and progress monitoring

---

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Docker Desktop** (for n8n)
3. **FFmpeg** ([Download here](https://ffmpeg.org/download.html))
4. **API Keys** (see below)

### Installation

```bash
# Clone or navigate to project directory
cd AutoFacts_AI

# Install dependencies
npm install

# Copy environment template
copy .env.example .env

# Edit .env and add your API keys
notepad .env

# Start Docker (n8n)
npm run docker:up

# Run workflow
npm run workflow
```

---

## 🔑 Required API Keys

Add these to your `.env` file:

### 1. OpenAI (ChatGPT 5.0 Go)
```
OPENAI_API_KEY=sk-...
```
Get from: https://platform.openai.com/api-keys

### 2. Google AI (Gemini 3 Pro)
```
GOOGLE_AI_API_KEY=...
```
Get from: https://aistudio.google.com/app/apikey

### 3. Perplexity (Premium)
```
PERPLEXITY_API_KEY=pplx-...
```
Get from: https://www.perplexity.ai/settings/api

### 4. YouTube Data API v3 (for post-warmup automation)
```
YOUTUBE_API_KEY=...
```
Get from: https://console.cloud.google.com/apis/credentials

> **Note**: YouTube API is only needed after 50 manual uploads

---

## 📁 Project Structure

```
AutoFacts_AI/
├── src/
│   ├── llm/
│   │   ├── chatgpt-client.js      # ChatGPT API integration
│   │   ├── gemini-client.js       # Gemini API integration
│   │   ├── perplexity-client.js   # Perplexity API integration
│   │   └── council.js             # LLM Council orchestration
│   ├── workflow/
│   │   ├── trend-discovery.js     # Trend discovery module
│   │   ├── deduplication.js       # Topic deduplication
│   │   ├── script-generator.js    # Script generation
│   │   ├── metadata-generator.js  # Metadata generation
│   │   └── main.js                # Main workflow orchestrator
│   ├── video/
│   │   └── ffmpeg-renderer.js     # Video rendering
│   └── upload/
│       └── manual-prep.js         # Manual upload preparation
├── config/
│   └── content-policy.json        # Content policies & rules
├── data/                          # Storage for logs & history
├── output/
│   ├── videos/                    # Generated videos
│   ├── scripts/                   # Approved scripts
│   ├── metadata/                  # Approved metadata
│   └── upload-instructions/       # Manual upload guides
├── n8n-workflows/                 # n8n workflow definitions
├── docker-compose.yml             # Docker configuration
├── package.json                   # Node.js dependencies
└── .env                           # API keys (create from .env.example)
```

---

## 🎬 Workflow Steps

The system executes these steps automatically:

1. **Trend Discovery** → Perplexity finds trending topics
2. **Deduplication** → Filters out topics used in last 7 days
3. **Script Generation** → ChatGPT creates factual script
4. **LLM Council Validation #1** → Validates script
5. **Video Assembly** → FFmpeg renders 9:16 video
6. **Metadata Generation** → ChatGPT creates title/description/hashtags
7. **LLM Council Validation #2** → Validates metadata
8. **Final Approval** → Gemini performs final safety check
9. **Upload Preparation** → Creates manual upload instructions

---

## 📤 Manual Upload Process (First 50 Videos)

After each workflow run, you'll find upload instructions in:
```
output/upload-instructions/upload_001.txt
```

**Steps:**
1. Open the `.txt` file for detailed instructions
2. Go to [YouTube Studio](https://studio.youtube.com)
3. Upload the video file (location in instructions)
4. Copy/paste the provided title, description, and hashtags
5. Set as "Not made for kids", Category: Education
6. Publish as Public

**Why manual uploads?**
- Establishes channel credibility
- Avoids YouTube spam detection
- Builds organic growth pattern

After 50 uploads, automation will be enabled automatically.

---

## 🏛️ LLM Council Decision Making

### Script Validation Checkpoint
```
Gemini 3 Pro:    ✅ APPROVE (Confidence: 0.85)
Perplexity:      ✅ APPROVE (Confidence: 0.90)
Decision:        ✅ APPROVED (2/2 votes)
```

### Metadata Validation Checkpoint
```
Gemini 3 Pro:    ✅ APPROVE (Confidence: 0.88)
ChatGPT:         ❌ REJECT (Clickbait detected)
Decision:        ❌ REJECTED (1/2 votes)
Action:          Regenerate metadata
```

### Final Approval
```
Gemini 3 Pro:    ✅ APPROVE (Confidence: 0.92)
Decision:        ✅ APPROVED - Ready for upload
```

---

## 🛡️ Content Safety

### Allowed Categories
✅ Human psychology (non-medical)  
✅ Brain facts (non-diagnostic)  
✅ Space facts  
✅ Ancient history (pre-1900)  
✅ Animal facts  

### Blocked Categories
❌ Medical advice  
❌ Financial advice  
❌ Politics  
❌ News  
❌ Speculative science  
❌ Opinion-based content  

### Anti-Hallucination Filters
Blocked words: "may", "might", "could", "possibly", "probably", "scientists say", "studies show"

---

## 📊 Monitoring Progress

### Upload Progress
```bash
# Check upload count
cat data/upload-log.template.json
```

### Workflow Results
```bash
# View latest workflow result
dir data\workflow-results
```

### Council Decisions
```bash
# View council decision logs
dir data\council-logs
```

---

## 🔧 Configuration

Edit `.env` to customize:

```bash
# Workflow
MAX_VIDEOS_PER_DAY=2
CRON_SCHEDULE=0 */12 * * *
TOPIC_DEDUP_DAYS=7

# Video
VIDEO_MIN_DURATION=25
VIDEO_MAX_DURATION=40
MIN_FACTS_PER_VIDEO=1
MAX_FACTS_PER_VIDEO=3

# LLM Council
COUNCIL_MIN_APPROVALS=2
MAX_REGENERATION_ATTEMPTS=2
```

---

## 🎯 Monetization Strategy

### YouTube Shorts Requirements
- ✅ 1,000 subscribers
- ✅ 10 million Shorts views (90 days)

### System Optimization
- **Daily output**: 1-2 videos
- **Quality focus**: LLM Council ensures high standards
- **Consistency**: Automated workflow runs every 12 hours
- **Engagement**: Trending topics + factual content

**Estimated timeline**: 3-6 months to monetization (varies by content performance)

---

## 🐛 Troubleshooting

### FFmpeg not found
```bash
# Windows: Add FFmpeg to PATH
# Or specify path in code: ffmpeg.setFfmpegPath('C:\\path\\to\\ffmpeg.exe')
```

### API Key errors
```bash
# Verify .env file exists and contains valid keys
cat .env
```

### Docker issues
```bash
# Restart Docker containers
npm run docker:down
npm run docker:up
```

---

## 📚 Additional Documentation

- [Setup Guide](docs/SETUP.md) - Detailed installation instructions
- [Workflow Guide](docs/WORKFLOW.md) - Complete workflow explanation
- [Monetization Guide](docs/MONETIZATION.md) - YouTube monetization tracking

---

## 🚀 Post-Monetization Upgrades

After YouTube monetization approval, you can enable:

- ✅ Neural TTS (ElevenLabs, Azure)
- ✅ Premium stock footage
- ✅ Full upload automation
- ✅ Multi-platform distribution (Instagram, Facebook, TikTok)

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🤝 Support

For issues or questions:
1. Check documentation in `docs/` folder
2. Review workflow logs in `data/workflow-results/`
3. Check council decision logs in `data/council-logs/`

---

**Built with ❤️ for content creators aiming for YouTube monetization**
