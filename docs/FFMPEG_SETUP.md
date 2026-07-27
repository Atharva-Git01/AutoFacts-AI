# FFmpeg Installation Guide for AutoFacts AI

## Current Status

✅ **Content Pipeline:** FULLY OPERATIONAL
- Script generation with LLaMA
- Council validation (3-model consensus)
- Metadata generation
- All quality checks passing

❌ **Video Rendering:** Requires FFmpeg installation

---

## Why FFmpeg is Needed

FFmpeg is the industry-standard tool for video processing. The AutoFacts AI system uses it to:
- Create 1080x1920 vertical videos (9:16 aspect ratio)
- Add text overlays with facts
- Apply fade effects
- Generate thumbnails
- Encode to MP4 format

---

## Installation Options

### Option 1: Chocolatey (Recommended - Fastest)

If you have Chocolatey installed:
```powershell
choco install ffmpeg -y
```

### Option 2: Winget (Windows 10/11)

```powershell
winget install Gyan.FFmpeg
```

### Option 3: Manual Installation

1. **Download FFmpeg:**
   - Visit: https://www.gyan.dev/ffmpeg/builds/
   - Download: `ffmpeg-release-essentials.zip`

2. **Extract:**
   - Extract to `C:\ffmpeg`
   - You should have `C:\ffmpeg\bin\ffmpeg.exe`

3. **Add to PATH:**
   - Open System Properties → Environment Variables
   - Edit "Path" variable
   - Add: `C:\ffmpeg\bin`
   - Click OK

4. **Verify Installation:**
   ```powershell
   ffmpeg -version
   ```

---

## After Installation

Once FFmpeg is installed, you can:

1. **Test video generation:**
   ```bash
   node test-workflow-manual.js
   ```

2. **Generate your first video:**
   - Videos will be saved to `./output/videos/`
   - Format: `video_[timestamp].mp4`
   - Resolution: 1080x1920 (YouTube Shorts ready)

3. **View the video:**
   - Check `./output/videos/` folder
   - Play with any media player

---

## What Happens Next

After FFmpeg installation, the complete workflow will:

1. ✅ Generate script (LLaMA)
2. ✅ Validate with council (3 models)
3. ✅ Generate metadata
4. ✅ Validate metadata
5. 🎬 **Render video** ← This step will work!
6. ✅ Prepare for upload

**Total time:** ~60-90 seconds per video  
**Cost:** $0.00

---

## Quick Start Commands

After installing FFmpeg:

```bash
# Verify FFmpeg is working
ffmpeg -version

# Generate your first video
node test-workflow-manual.js

# Check output
dir output\videos
```

---

## Troubleshooting

**"ffmpeg is not recognized":**
- Restart your terminal after installation
- Verify PATH includes FFmpeg bin folder
- Try running: `where.exe ffmpeg`

**"Permission denied":**
- Run PowerShell as Administrator
- Check antivirus isn't blocking

**"Missing codec":**
- Download the "essentials" build (includes all codecs)
- Don't use "static" or "shared" builds

---

## Ready to Install?

Choose your preferred method above and install FFmpeg. Once done, let me know and I'll run the full pipeline to generate your first video!
