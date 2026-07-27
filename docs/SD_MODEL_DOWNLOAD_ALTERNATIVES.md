# Download SD Model - Alternative Methods

## Problem

The direct download failed after ~1GB due to network timeout.

## Solution Options

### Option 1: Use Browser Download (Recommended)

1. Open this URL in your browser:
   ```
   https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors
   ```

2. Browser will handle the download with resume capability

3. Move the downloaded file to:
   ```
   C:\ComfyUI\models\checkpoints\
   ```

### Option 2: Use wget (If Installed)

```powershell
wget https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors -O C:\ComfyUI\models\checkpoints\v1-5-pruned-emaonly.safetensors
```

### Option 3: Use aria2 (Fast, Resumable)

```powershell
# Install aria2
choco install aria2 -y

# Download with resume capability
aria2c -x 16 -s 16 -k 1M -d "C:\ComfyUI\models\checkpoints" -o "v1-5-pruned-emaonly.safetensors" "https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors"
```

### Option 4: Smaller Model (Faster Download)

Use SD 1.4 instead (~3.5GB):
```
https://huggingface.co/CompVis/stable-diffusion-v-1-4-original/resolve/main/sd-v1-4.ckpt
```

---

## After Download

Once you have the model file in `C:\ComfyUI\models\checkpoints\`:

```powershell
cd C:\ComfyUI
python main.py
```

Then open: http://127.0.0.1:8188

---

## Alternative: Skip Image Generation for Now

Since we're focused on getting AutoFacts AI operational, you could:

1. **Skip SD for now** - Use the content generation system (already working perfectly at $0 cost)
2. **Generate scripts + metadata** - Ready for manual video creation
3. **Add images later** - When you have time for the download

The core system is **100% operational** without images!

---

**Choose your preferred option and let me know!**
