# AutoFacts AI - Setup Guide

Complete installation and configuration instructions.

---

## Prerequisites

### 1. Node.js (v18+)

**Check if installed:**
```bash
node --version
```

**Install if needed:**
- Download from: https://nodejs.org/
- Choose LTS version
- Run installer with default options

### 2. Docker Desktop

**Required for n8n automation engine**

- Download from: https://www.docker.com/products/docker-desktop/
- Install and start Docker Desktop
- Verify installation:
```bash
docker --version
docker-compose --version
```

### 3. FFmpeg

**Required for video rendering**

**Windows Installation:**
1. Download from: https://ffmpeg.org/download.html
2. Extract to `C:\ffmpeg`
3. Add to PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add `C:\ffmpeg\bin`
4. Verify:
```bash
ffmpeg -version
```

---

## Installation Steps

### Step 1: Install Node Dependencies

```bash
cd C:\Users\asr26\OneDrive\Desktop\Reaper\MyProjects\AutoFacts_AI
npm install
```

This installs:
- `axios` - HTTP client for API calls
- `dotenv` - Environment variable management
- `fluent-ffmpeg` - FFmpeg wrapper
- `@google/generative-ai` - Gemini API client
- `openai` - OpenAI API client
- And more...

### Step 2: Configure Environment Variables

```bash
# Copy template
copy .env.example .env

# Edit with your API keys
notepad .env
```

**Required API Keys:**

#### OpenAI (ChatGPT)
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy key and add to `.env`:
```
OPENAI_API_KEY=sk-proj-...
```

#### Google AI (Gemini)
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API key"
3. Copy key and add to `.env`:
```
GOOGLE_AI_API_KEY=AIza...
```

#### Perplexity
1. Go to https://www.perplexity.ai/settings/api
2. Generate API key (requires Premium subscription)
3. Copy key and add to `.env`:
```
PERPLEXITY_API_KEY=pplx-...
```

#### YouTube Data API (Optional - for later)
1. Go to https://console.cloud.google.com/
2. Create new project or select existing
3. Enable "YouTube Data API v3"
4. Create credentials (API key)
5. Copy key and add to `.env`:
```
YOUTUBE_API_KEY=AIza...
```

### Step 3: Initialize Data Files

```bash
# Create data directory structure
mkdir data\council-logs
mkdir data\workflow-results
mkdir output\videos
mkdir output\scripts
mkdir output\metadata
mkdir output\upload-instructions

# Copy template files to actual data files
copy data\topic-history.template.json data\topic-history.json
copy data\analytics.template.json data\analytics.json
copy data\upload-log.template.json data\upload-log.json
```

### Step 4: Start Docker (n8n)

```bash
# Start n8n container
npm run docker:up

# Verify n8n is running
# Open browser: http://localhost:5678
```

**n8n First-Time Setup:**
1. Open http://localhost:5678
2. Create admin account
3. Username: `admin`
4. Password: (choose a secure password)

### Step 5: Test Installation

```bash
# Test workflow (dry run)
node src/workflow/main.js
```

This will:
- ✅ Test API connections
- ✅ Discover trends
- ✅ Generate a test script
- ✅ Validate through LLM Council
- ✅ Create a test video

---

## Verification Checklist

Before running the full workflow, verify:

- [ ] Node.js installed (`node --version`)
- [ ] Docker running (`docker ps`)
- [ ] FFmpeg installed (`ffmpeg -version`)
- [ ] All API keys in `.env`
- [ ] Data directories created
- [ ] n8n accessible at http://localhost:5678
- [ ] Test workflow runs successfully

---

## Common Issues

### Issue: "OPENAI_API_KEY is required"

**Solution:**
```bash
# Verify .env file exists
dir .env

# Check contents
type .env

# Ensure no extra spaces or quotes around API keys
```

### Issue: "FFmpeg not found"

**Solution:**
```bash
# Check FFmpeg in PATH
where ffmpeg

# If not found, add to PATH or specify in code
# Edit src/video/ffmpeg-renderer.js:
# import ffmpeg from 'fluent-ffmpeg';
# ffmpeg.setFfmpegPath('C:\\ffmpeg\\bin\\ffmpeg.exe');
```

### Issue: "Docker daemon not running"

**Solution:**
1. Open Docker Desktop
2. Wait for it to start (green icon in system tray)
3. Retry: `npm run docker:up`

### Issue: "Port 5678 already in use"

**Solution:**
```bash
# Stop existing n8n
npm run docker:down

# Or change port in docker-compose.yml
# Edit: ports: - "5679:5678"
```

---

## Next Steps

After successful setup:

1. **Read Workflow Guide**: `docs/WORKFLOW.md`
2. **Run First Workflow**: `npm run workflow`
3. **Check Output**: `output/upload-instructions/upload_001.txt`
4. **Upload to YouTube**: Follow instructions in output file
5. **Monitor Progress**: Track uploads in `data/upload-log.json`

---

## Scheduled Execution (Optional)

To run workflow automatically every 12 hours:

### Option 1: Windows Task Scheduler

1. Open Task Scheduler
2. Create Basic Task
3. Trigger: Daily, repeat every 12 hours
4. Action: Start a program
5. Program: `node`
6. Arguments: `src/workflow/main.js`
7. Start in: `C:\Users\asr26\OneDrive\Desktop\Reaper\MyProjects\AutoFacts_AI`

### Option 2: n8n Workflow (Recommended)

1. Open n8n: http://localhost:5678
2. Import workflow from `n8n-workflows/autofacts-main-workflow.json`
3. Activate workflow
4. Runs automatically on schedule

---

## Updating Configuration

Edit `.env` to customize behavior:

```bash
# Maximum videos per day
MAX_VIDEOS_PER_DAY=2

# Cron schedule (every 12 hours)
CRON_SCHEDULE=0 */12 * * *

# Topic deduplication window
TOPIC_DEDUP_DAYS=7

# Manual upload threshold
MANUAL_UPLOAD_THRESHOLD=50

# Video settings
VIDEO_MIN_DURATION=25
VIDEO_MAX_DURATION=40
MIN_FACTS_PER_VIDEO=1
MAX_FACTS_PER_VIDEO=3

# LLM Council settings
COUNCIL_MIN_APPROVALS=2
MAX_REGENERATION_ATTEMPTS=2
```

---

## Backup and Maintenance

### Backup Important Data

```bash
# Backup data directory
xcopy data data_backup\ /E /I

# Backup output
xcopy output output_backup\ /E /I
```

### Clean Old Logs

```bash
# Remove old workflow results (older than 30 days)
# Manually delete from data/workflow-results/

# Clean topic history
node -e "require('./src/workflow/deduplication.js').default.prototype.cleanOldTopics()"
```

---

## Support

If you encounter issues:

1. Check this setup guide
2. Review error messages in console
3. Check logs in `data/workflow-results/`
4. Verify API keys are valid and have credits
5. Ensure Docker is running

---

**Setup complete! You're ready to start generating content. 🚀**
