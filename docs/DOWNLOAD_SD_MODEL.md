# ⚠️ Missing SD 1.5 Model!

## Issue
The Stable Diffusion 1.5 base model (`v1-5-pruned-emaonly.safetensors`) is not installed.

The models you downloaded (`qwen_3_4b` and `z_image_turbo_bf16`) are not standard Stable Diffusion checkpoint models.

## Solution: Download SD 1.5 Model

### Option 1: Direct Download (Recommended)

**Download Link:**
https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors

**File Size:** ~4 GB

**After download, move to:**
```
C:\ComfyUI\models\checkpoints\v1-5-pruned-emaonly.safetensors
```

### Option 2: PowerShell Download

```powershell
# Download SD 1.5 model
$url = "https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors"
$output = "C:\ComfyUI\models\checkpoints\v1-5-pruned-emaonly.safetensors"

Write-Host "Downloading SD 1.5 model (~4GB)..."
Invoke-WebRequest -Uri $url -OutFile $output -UseBasicParsing

Write-Host "✅ Download complete!"
```

---

## Alternative: Use Existing Models

If you want to use the models you already downloaded, we need to verify they are compatible Stable Diffusion models.

### Check Model Type

The models you have:
- `qwen_3_4b.safetensors` - Likely a language model, not for image generation
- `z_image_turbo_bf16.safetensors` - Might be a specialized SD model
- `pixel_art_style_z_image_turbo.safetensors` - LoRA style model

---

## Recommended Action

**Download the SD 1.5 model** - it's the most reliable and well-tested model for ComfyUI.

Once downloaded, the video generation will work!
