# AutoFacts AI - Quick Reference

## 🚀 Quick Commands

```bash
# Install dependencies
npm install

# Start Docker (n8n)
npm run docker:up

# Run workflow
npm run workflow
# OR
node src/workflow/main.js
# OR (Windows)
start-workflow.bat

# Stop Docker
npm run docker:down
```

---

## 📋 Before First Run

1. **Add API Keys to `.env`**
   ```bash
   copy .env.example .env
   notepad .env
   ```

2. **Initialize Data Files**
   ```bash
   copy data\topic-history.template.json data\topic-history.json
   copy data\analytics.template.json data\analytics.json
   copy data\upload-log.template.json data\upload-log.json
   ```

3. **Install FFmpeg**
   - Download: https://ffmpeg.org/download.html
   - Add to Windows PATH

---

## 🔑 API Keys Needed

| Service | Environment Variable | Get From |
|---------|---------------------|----------|
| OpenAI | `OPENAI_API_KEY` | https://platform.openai.com/api-keys |
| Google AI | `GOOGLE_AI_API_KEY` | https://aistudio.google.com/app/apikey |
| Perplexity | `PERPLEXITY_API_KEY` | https://www.perplexity.ai/settings/api |
| YouTube | `YOUTUBE_API_KEY` | https://console.cloud.google.com/apis/credentials |

---

## 📁 Important Files

### Configuration
- `.env` - API keys and settings
- `config/content-policy.json` - Content rules

### Workflow Modules
- `src/workflow/main.js` - Main orchestrator
- `src/llm/council.js` - LLM Council

### Output
- `output/videos/` - Generated videos
- `output/upload-instructions/` - Upload guides
- `data/workflow-results/` - Execution logs

---

## 🎬 After Workflow Runs

1. Check `output/upload-instructions/upload_001.txt`
2. Open YouTube Studio: https://studio.youtube.com
3. Upload video following instructions
4. Repeat for each workflow run

---

## 📊 Track Progress

```bash
# Check upload count
type data\upload-log.json

# View latest workflow result
dir data\workflow-results

# View council decisions
dir data\council-logs
```

---

## 🐛 Common Issues

### "OPENAI_API_KEY is required"
→ Create `.env` from `.env.example` and add your API keys

### "FFmpeg not found"
→ Install FFmpeg and add to PATH

### "Docker daemon not running"
→ Start Docker Desktop

---

## 📚 Full Documentation

- [README.md](README.md) - Complete overview
- [docs/SETUP.md](docs/SETUP.md) - Detailed setup
- [Walkthrough](C:\Users\asr26\.gemini\antigravity\brain\6bef18a8-0edd-400f-a892-5a65422e3566\walkthrough.md) - Implementation details

---

## 🎯 Monetization Goal

**YouTube Shorts Requirements:**
- 1,000 subscribers
- 10 million views (90 days)

**System Output:**
- 1-2 videos per day
- High quality (LLM Council validated)
- Trending topics for engagement

**Timeline:** 3-6 months estimated
