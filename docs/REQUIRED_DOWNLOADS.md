# Required Downloads for Stable Diffusion Setup

## 📋 Files to Download

Based on your screenshot, you need to download these files:

### 1. Epic Installer (Optional - for Epic Games integration)
- **File:** `EpicInstaller-19.0.0-90e12c8396f94fb29e15d22e5b8875de.msi`
- **Type:** MSI Installer
- **Purpose:** Epic Games launcher (only if you need Epic Games integration)
- **Priority:** ⚠️ Low (skip unless you need Epic Games)

### 2. Pixel Art Style Model
- **File:** `pixel_art_style_z_image_turbo.safetensors`
- **Type:** LoRA/Style Model
- **Destination:** `C:\ComfyUI\models\loras\`
- **Purpose:** Adds pixel art style capability
- **Priority:** 🟡 Medium

### 3. Z Image Turbo Model (BF16)
- **File:** `z_image_turbo_bf16.safetensors`
- **Type:** Checkpoint/Model
- **Destination:** `C:\ComfyUI\models\checkpoints\`
- **Purpose:** Fast image generation model
- **Priority:** 🟢 High (recommended for speed)

### 4. AutoEncoder (AE)
- **File:** `ae.safetensors`
- **Type:** VAE/AutoEncoder
- **Destination:** `C:\ComfyUI\models\vae\`
- **Purpose:** Image encoding/decoding
- **Priority:** 🟢 High (required for quality)

### 5. Gwen 3 4B Model
- **File:** `gwen_3_4b.safetensors`
- **Type:** Model
- **Destination:** `C:\ComfyUI\models\checkpoints\`
- **Purpose:** Alternative generation model
- **Priority:** 🟡 Medium

---

## 📥 Download Instructions

### Where to Download From?

These files are typically hosted on:
1. **Hugging Face** - https://huggingface.co/
2. **CivitAI** - https://civitai.com/
3. **Official Stability AI** - https://stability.ai/

### Search Strategy:

For each file, search on Hugging Face or CivitAI:

#### Example for `z_image_turbo_bf16.safetensors`:
```
Search: "z image turbo bf16" site:huggingface.co
```

#### Example for `ae.safetensors`:
```
Search: "ae safetensors vae" site:huggingface.co
```

---

## 📂 Installation Steps

### Step 1: Create Required Directories

```powershell
# Navigate to ComfyUI
cd C:\ComfyUI

# Create model directories if they don't exist
mkdir models\checkpoints -Force
mkdir models\loras -Force
mkdir models\vae -Force
```

### Step 2: Move Downloaded Files

After downloading each file, move it to the appropriate directory:

```powershell
# Example: Move checkpoint models
Move-Item "$env:USERPROFILE\Downloads\z_image_turbo_bf16.safetensors" "C:\ComfyUI\models\checkpoints\"
Move-Item "$env:USERPROFILE\Downloads\gwen_3_4b.safetensors" "C:\ComfyUI\models\checkpoints\"

# Move VAE/AutoEncoder
Move-Item "$env:USERPROFILE\Downloads\ae.safetensors" "C:\ComfyUI\models\vae\"

# Move LoRA/Style models
Move-Item "$env:USERPROFILE\Downloads\pixel_art_style_z_image_turbo.safetensors" "C:\ComfyUI\models\loras\"
```

### Step 3: Verify Installation

```powershell
# List checkpoint models
Get-ChildItem "C:\ComfyUI\models\checkpoints\"

# List VAE models
Get-ChildItem "C:\ComfyUI\models\vae\"

# List LoRA models
Get-ChildItem "C:\ComfyUI\models\loras\"
```

---

## 🎯 Recommended Download Links

### 1. Z Image Turbo (Priority: HIGH)
**Search:** https://huggingface.co/search/full-text?q=z+image+turbo+bf16

**Alternative:** SD Turbo is a fast generation model
- https://huggingface.co/stabilityai/sd-turbo
- Download: `sd_turbo.safetensors`

### 2. AutoEncoder (ae.safetensors) (Priority: HIGH)
**Search:** https://huggingface.co/search/full-text?q=vae+ae+safetensors

**Alternative:** Use SD 1.5 VAE
- https://huggingface.co/stabilityai/sd-vae-ft-mse-original
- Download: `vae-ft-mse-840000-ema-pruned.safetensors`

### 3. Pixel Art Style (Priority: MEDIUM)
**Search:** https://civitai.com/search/models?query=pixel%20art%20lora

**Alternative:** Many pixel art LoRAs available on CivitAI

### 4. Gwen 3 4B (Priority: MEDIUM)
**Search:** https://huggingface.co/search/full-text?q=gwen+3+4b

---

## ⚡ Quick Start (Minimum Required)

If you want to get started quickly, you only need:

### Essential Files:
1. ✅ **SD 1.5 Base Model** (already in progress from PHASE_8_COMPLETION.md)
   - `v1-5-pruned-emaonly.safetensors` → `C:\ComfyUI\models\checkpoints\`

2. ✅ **VAE (Optional but recommended)**
   - Download: https://huggingface.co/stabilityai/sd-vae-ft-mse-original/resolve/main/vae-ft-mse-840000-ema-pruned.safetensors
   - Save to: `C:\ComfyUI\models\vae\`

### Optional Enhancement Files:
3. 🟡 **Turbo Model** (for faster generation)
   - `z_image_turbo_bf16.safetensors` or `sd_turbo.safetensors`

4. 🟡 **Style LoRAs** (for specific art styles)
   - `pixel_art_style_z_image_turbo.safetensors`

---

## 🔍 How to Find These Files

### Method 1: Direct Search
```
1. Go to https://huggingface.co/
2. Search for the exact filename
3. Look for "Files and versions" tab
4. Click download icon next to .safetensors file
```

### Method 2: CivitAI
```
1. Go to https://civitai.com/
2. Search for model name
3. Click "Download" button
4. Choose the .safetensors version
```

### Method 3: Google Search
```
Search: "[filename] download huggingface"
Example: "z_image_turbo_bf16.safetensors download huggingface"
```

---

## ✅ Verification Checklist

After downloading and installing:

- [ ] SD 1.5 base model in `checkpoints/` (~4GB)
- [ ] VAE model in `vae/` (~300MB)
- [ ] (Optional) Turbo model in `checkpoints/`
- [ ] (Optional) Style LoRAs in `loras/`
- [ ] ComfyUI starts without errors
- [ ] Models appear in ComfyUI dropdown menus

---

## 🚨 Important Notes

1. **File Sizes:**
   - Checkpoint models: 2-7 GB each
   - VAE models: 200-400 MB
   - LoRA models: 50-200 MB

2. **Disk Space:**
   - Ensure you have at least 10-15 GB free space

3. **Download Time:**
   - Large models may take 10-30 minutes depending on internet speed

4. **Epic Installer:**
   - ⚠️ Skip this unless you specifically need Epic Games integration
   - Not required for Stable Diffusion/ComfyUI

---

## 🎯 Next Steps After Download

1. ✅ Complete all downloads
2. ✅ Move files to correct directories
3. ✅ Start ComfyUI: `cd C:\ComfyUI && python main.py`
4. ✅ Verify models appear in UI
5. ✅ Test image generation
6. ✅ Continue with PHASE_8_COMPLETION.md

---

## 💡 Need Help Finding Files?

If you can't find a specific file, let me know and I can:
1. Search for alternative models
2. Provide direct download links
3. Suggest equivalent replacements
4. Help troubleshoot download issues

---

**Ready to download? Start with the essential files first, then add optional enhancements later!**
