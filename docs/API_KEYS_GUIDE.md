# AutoFacts AI - API Keys Setup Guide

## 🔑 Required API Keys

You need **3 API keys** to run the AutoFacts AI workflow. Here's exactly what you need and where to add them:

---

## 1️⃣ OpenAI API Key (ChatGPT 5.0 Go)

### What it's used for:
- ✅ Script generation (Step 3)
- ✅ Metadata generation (Step 6)
- ✅ Generates titles, descriptions, hashtags

### Where to get it:
1. Go to: **https://platform.openai.com/api-keys**
2. Sign in to your OpenAI account
3. Click "Create new secret key"
4. Copy the key (starts with `sk-proj-...`)

### Where to add it:
**File:** `.env` (in project root)

```bash
OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
```

### Cost:
- Pay-per-use (GPT-4 pricing)
- Estimated: ~$0.01-0.05 per video
- Monitor usage: https://platform.openai.com/usage

---

## 2️⃣ Google AI API Key (Gemini 3 Pro)

### What it's used for:
- ✅ Script validation (LLM Council)
- ✅ Metadata validation (LLM Council)
- ✅ Final pre-upload approval
- ✅ **Tie-breaker** in LLM Council voting

### Where to get it:
1. Go to: **https://aistudio.google.com/app/apikey**
2. Sign in with your Google account
3. Click "Create API key"
4. Copy the key (starts with `AIza...`)

### Where to add it:
**File:** `.env` (in project root)

```bash
GOOGLE_AI_API_KEY=AIzaYOUR_KEY_HERE
```

### Cost:
- **FREE** tier available (60 requests/minute)
- Gemini Pro is currently free
- Check limits: https://ai.google.dev/pricing

---

## 3️⃣ Perplexity API Key (Premium)

### What it's used for:
- ✅ Trend discovery (Step 1)
- ✅ Topic validation
- ✅ Fact cross-referencing (LLM Council)

### Where to get it:
1. Go to: **https://www.perplexity.ai/settings/api**
2. Sign in to your Perplexity account
3. **Note:** Requires **Perplexity Pro subscription** ($20/month)
4. Generate API key
5. Copy the key (starts with `pplx-...`)

### Where to add it:
**File:** `.env` (in project root)

```bash
PERPLEXITY_API_KEY=pplx-YOUR_KEY_HERE
```

### Cost:
- Requires Perplexity Pro subscription ($20/month)
- API usage included in subscription
- Check: https://www.perplexity.ai/settings/api

---

## 4️⃣ YouTube Data API Key (OPTIONAL - Not Needed Now)

### What it's used for:
- ⏳ Automated uploads (after 50 manual uploads)
- ⏳ Channel statistics
- ⏳ Monetization progress tracking

### When you need it:
- **NOT REQUIRED** for first 50 videos (manual upload phase)
- Only needed after completing 50 manual uploads

### Where to get it (when ready):
1. Go to: **https://console.cloud.google.com/apis/credentials**
2. Create a new project
3. Enable "YouTube Data API v3"
4. Create credentials (API key)
5. Copy the key

### Where to add it:
**File:** `.env` (in project root)

```bash
YOUTUBE_API_KEY=AIzaYOUR_YOUTUBE_KEY_HERE
```

### Cost:
- **FREE** (10,000 quota units/day)
- Sufficient for this project

---

## 📝 Step-by-Step Setup

### Step 1: Create .env file

```bash
# In project root directory
cd C:\Users\asr26\OneDrive\Desktop\Reaper\MyProjects\AutoFacts_AI

# Copy template
copy .env.example .env
```

### Step 2: Edit .env file

```bash
# Open in notepad
notepad .env
```

### Step 3: Add your API keys

Replace the placeholder text with your actual API keys:

```bash
# ============================================
# LLM API KEYS (REQUIRED)
# ============================================

# OpenAI API Key for ChatGPT 5.0 Go
# Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-PASTE_YOUR_KEY_HERE

# Google AI API Key for Gemini 3 Pro
# Get from: https://aistudio.google.com/app/apikey
GOOGLE_AI_API_KEY=AIzaPASTE_YOUR_KEY_HERE

# Perplexity API Key (Premium)
# Get from: https://www.perplexity.ai/settings/api
PERPLEXITY_API_KEY=pplx-PASTE_YOUR_KEY_HERE

# YouTube Data API v3 Key (OPTIONAL - for later)
# Get from: https://console.cloud.google.com/apis/credentials
# YOUTUBE_API_KEY=your_youtube_api_key_here
```

### Step 4: Save and close

- Press `Ctrl+S` to save
- Close Notepad

### Step 5: Verify

```bash
# Check if .env exists
dir .env

# Should show the file with your API keys
```

---

## 🔍 Where API Keys Are Used in Code

### OpenAI (ChatGPT)
**Files:**
- `src/llm/chatgpt-client.js` - Line 9: `this.apiKey = process.env.OPENAI_API_KEY;`

**Used in:**
- Script generation (`generateScript()`)
- Metadata generation (`generateMetadata()`)

### Google AI (Gemini)
**Files:**
- `src/llm/gemini-client.js` - Line 11: `this.apiKey = process.env.GOOGLE_AI_API_KEY;`

**Used in:**
- Script validation (`validateScript()`)
- Metadata validation (`validateMetadata()`)
- Final approval (`finalApproval()`)

### Perplexity
**Files:**
- `src/llm/perplexity-client.js` - Line 11: `this.apiKey = process.env.PERPLEXITY_API_KEY;`

**Used in:**
- Trend discovery (`discoverTrends()`)
- Fact validation (`validateFacts()`)
- Topic validation (`validateTopic()`)

### YouTube API (Optional)
**Files:**
- `src/upload/youtube-api.js` - Line 13: `this.apiKey = process.env.YOUTUBE_API_KEY;`

**Used in:**
- Channel stats (`getChannelStats()`)
- Monetization check (`checkMonetizationEligibility()`)
- Automated uploads (future)

---

## ⚠️ Important Security Notes

### DO NOT:
- ❌ Commit `.env` to Git (already in `.gitignore`)
- ❌ Share your API keys publicly
- ❌ Hardcode API keys in source files

### DO:
- ✅ Keep `.env` file private
- ✅ Use `.env.example` as template
- ✅ Regenerate keys if exposed

---

## 🧪 Test Your API Keys

After adding API keys, test them:

```bash
# Run a test workflow
npm run workflow
```

**Expected output:**
```
🔍 STEP 1: Trend Discovery
✅ Found 5 trending topics

📝 STEP 3: Script Generation
✅ Script generated

🏛️  LLM COUNCIL: Script Validation Checkpoint
📊 Council Decision: APPROVED
```

**If you see errors:**
- `OPENAI_API_KEY is required` → Check OpenAI key in `.env`
- `GOOGLE_AI_API_KEY is required` → Check Google AI key in `.env`
- `PERPLEXITY_API_KEY is required` → Check Perplexity key in `.env`

---

## 💰 Cost Estimate

### Per Video (Estimated):
- **OpenAI (ChatGPT):** ~$0.01-0.05
- **Google AI (Gemini):** FREE
- **Perplexity:** Included in $20/month subscription
- **YouTube API:** FREE

### Monthly (2 videos/day × 30 days):
- **OpenAI:** ~$0.60-$3.00
- **Perplexity Pro:** $20.00
- **Total:** ~$20.60-$23.00/month

### After Monetization:
Revenue from YouTube ads should cover API costs.

---

## 📋 Quick Checklist

Before running workflow:
- [ ] Created `.env` file from `.env.example`
- [ ] Added OpenAI API key
- [ ] Added Google AI API key
- [ ] Added Perplexity API key
- [ ] Saved `.env` file
- [ ] YouTube API key (skip for now)

---

## 🆘 Troubleshooting

### "OPENAI_API_KEY is required"
**Solution:**
1. Check `.env` file exists in project root
2. Verify key starts with `sk-proj-`
3. No extra spaces or quotes around key
4. Restart terminal after adding key

### "Invalid API key"
**Solution:**
1. Regenerate key from provider website
2. Copy entire key (no spaces)
3. Paste in `.env` file
4. Save file

### "Rate limit exceeded"
**Solution:**
1. Wait a few minutes
2. Check API usage on provider dashboard
3. Upgrade plan if needed

---

## 🎯 Summary

**You need RIGHT NOW:**
1. ✅ OpenAI API Key → https://platform.openai.com/api-keys
2. ✅ Google AI API Key → https://aistudio.google.com/app/apikey
3. ✅ Perplexity API Key → https://www.perplexity.ai/settings/api

**You need LATER (after 50 uploads):**
4. ⏳ YouTube API Key → https://console.cloud.google.com/apis/credentials

**Add all keys to:** `.env` file in project root

**Then run:** `npm run workflow`

---

**Ready to generate your first video! 🚀**
