# Stable Diffusion WebUI - First Run Instructions

## ✅ Installation Complete!

**Location:** `C:\stable-diffusion-webui`

---

## 🚀 First-Time Setup (Required)

### Step 1: Start WebUI

Open PowerShell and run:
```powershell
cd C:\stable-diffusion-webui
.\webui.bat
```

### Step 2: Wait for Setup to Complete

**What happens:**
1. ⏳ Python environment setup (2-3 min)
2. ⏳ Package installation (3-5 min)
3. ⏳ Model download (~4GB, 5-10 min)
4. ✅ WebUI starts

**You'll see this when ready:**
```
Running on local URL: http://127.0.0.1:7860
```

### Step 3: Verify WebUI is Working

1. Open browser: http://127.0.0.1:7860
2. You should see the Stable Diffusion interface
3. **Keep the terminal window open!**

---

## 🧪 Test Image Generation

Once WebUI is running, test it:

1. In the WebUI interface:
   - **Prompt:** `cosmic nebula, swirling stars, deep space, 8k`
   - **Negative prompt:** `text, watermark, people`
   - Click **Generate**

2. Wait ~10-30 seconds
3. Image should appear

---

## 🔌 Verify API Access

Open in browser: http://127.0.0.1:7860/docs

You should see the API documentation (FastAPI interface).

---

## ⚠️ Important Notes

1. **Keep WebUI running** - Don't close the terminal
2. **First generation is slow** - Model needs to load (~1-2 min)
3. **Subsequent generations are faster** - 5-15 seconds
4. **GPU recommended** - Much faster than CPU

---

## 🎯 Next Steps (After WebUI is Running)

Once you see "Running on local URL: http://127.0.0.1:7860":

1. Let me know it's running
2. I'll test the API connection
3. I'll create the video renderer
4. We'll generate your first SD-powered video!

---

## 🆘 Troubleshooting

**"Python not found":**
- Restart PowerShell
- Verify: `python --version`

**"Out of memory":**
- Close other applications
- WebUI will use `--medvram` automatically

**"Download failed":**
- Check internet connection
- Restart `webui.bat`

**"Port already in use":**
- Close other applications using port 7860
- Or edit `webui-user.bat` to use different port

---

## 📊 Expected Performance

**With GPU (NVIDIA RTX 3060+):**
- First image: 30-60 seconds (model loading)
- Subsequent: 5-15 seconds

**With CPU:**
- First image: 2-5 minutes
- Subsequent: 1-3 minutes

---

**Ready to start? Run the command above!**
