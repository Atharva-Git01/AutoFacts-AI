# Stable Diffusion Quick Start for AutoFacts AI

## 🎯 Goal
Replace FFmpeg text-only videos with professional SD-generated images + simple slideshow.

---

## 📥 Installation (Choose One Method)

### Method 1: AUTOMATIC1111 WebUI (Recommended)

**Step 1: Install Prerequisites**
```powershell
# Install Git
winget install Git.Git

# Install Python 3.10 (if not installed)
winget install Python.Python.3.10
```

**Step 2: Clone and Setup**
```powershell
# Clone repository
cd C:\
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui

# Run setup (downloads base model automatically)
.\webui-user.bat
```

**Step 3: Enable API**
Edit `webui-user.bat`, change this line:
```batch
set COMMANDLINE_ARGS=--api --listen
```

**Step 4: Download Better Model**
1. Go to: https://civitai.com/models/112902/dreamshaper-xl
2. Download `DreamShaperXL_v2.safetensors`
3. Place in: `C:\stable-diffusion-webui\models\Stable-diffusion\`

**Step 5: Start WebUI**
```powershell
.\webui-user.bat
```

Access at: http://127.0.0.1:7860

---

### Method 2: ComfyUI (More Control)

```powershell
# Clone ComfyUI
cd C:\
git clone https://github.com/comfyanonymous/ComfyUI.git
cd ComfyUI

# Install dependencies
pip install -r requirements.txt

# Run
python main.py
```

---

## 🧪 Test Image Generation

### Via Web Interface
1. Open http://127.0.0.1:7860
2. Enter prompt: `cosmic nebula with swirling stars, deep space, 8k, photorealistic`
3. Negative prompt: `text, watermark, people, faces`
4. Click "Generate"

### Via API (Node.js)
```javascript
import axios from 'axios';
import fs from 'fs/promises';

async function testSD() {
    const response = await axios.post('http://127.0.0.1:7860/sdapi/v1/txt2img', {
        prompt: 'cosmic nebula, stars, deep space, 8k',
        negative_prompt: 'text, watermark, people',
        steps: 20,
        width: 1080,
        height: 1920,
        cfg_scale: 7
    });

    // Save image
    const imageBuffer = Buffer.from(response.data.images[0], 'base64');
    await fs.writeFile('test-output.png', imageBuffer);
    console.log('✅ Image saved!');
}

testSD();
```

---

## 🎨 Prompt Templates

### Space Facts
```
Prompt: cosmic nebula, swirling galaxies, stars, deep space, 8k, photorealistic
Negative: text, watermark, people, faces, signature
```

### Animals
```
Prompt: wildlife photography, [animal], natural habitat, national geographic style, 8k
Negative: text, cartoon, low quality, people
```

### History
```
Prompt: historical [era], vintage photograph, sepia tone, detailed, archival quality
Negative: text, modern, people faces, watermark
```

### Brain/Psychology
```
Prompt: abstract neural network, brain synapses, colorful, scientific illustration
Negative: text, realistic brain, medical imagery, people
```

---

## 🔧 Integration with AutoFacts AI

### Step 1: Install axios (if not installed)
```bash
npm install axios
```

### Step 2: Create SD Client
Create `src/image/sd-client.js` (see implementation plan)

### Step 3: Update Workflow
Modify `src/workflow/main.js` to use SD images instead of FFmpeg text

### Step 4: Simplify Video Generation
Use FFmpeg for simple slideshow (no complex filters needed)

---

## ⚙️ Configuration

### Recommended Settings

**For Quality:**
- Steps: 20-30
- CFG Scale: 7-8
- Sampler: DPM++ 2M Karras
- Resolution: 1080x1920

**For Speed:**
- Steps: 15-20
- CFG Scale: 6-7
- Sampler: Euler a
- Resolution: 1080x1920

**For GPU < 8GB:**
- Use `--medvram` flag in webui-user.bat
- Reduce steps to 15
- Consider 768x1368 resolution

---

## 📊 Performance Expectations

### With GPU (NVIDIA RTX 3060+)
- Image generation: 5-10 seconds
- Video assembly: 5-10 seconds
- **Total:** ~15-20 seconds per video

### With CPU Only
- Image generation: 2-5 minutes
- Video assembly: 5-10 seconds
- **Total:** ~2-5 minutes per video

### Optimization Tips
1. Keep WebUI running (don't restart)
2. Use same model (avoid loading different models)
3. Cache common prompts
4. Generate images in batch

---

## 🎯 Quality Checklist

Before integrating, verify:
- [ ] WebUI starts without errors
- [ ] API endpoint responds (http://127.0.0.1:7860)
- [ ] Test image generates successfully
- [ ] Image quality is acceptable
- [ ] Generation time is reasonable
- [ ] No watermarks or text in images

---

## 🚀 Next Steps

1. **Install SD WebUI** (30 min)
2. **Test image generation** (15 min)
3. **Create SD client** (30 min)
4. **Update video renderer** (30 min)
5. **Generate first video** (15 min)

**Total Time:** ~2 hours  
**Result:** Professional videos at $0 cost!

---

## 🆘 Troubleshooting

**"Out of memory" error:**
- Add `--medvram` or `--lowvram` to webui-user.bat
- Reduce image resolution
- Close other applications

**"Model not found":**
- Check model is in `models/Stable-diffusion/`
- Select model in WebUI dropdown
- Restart WebUI

**"API not responding":**
- Verify `--api` flag in webui-user.bat
- Check WebUI is running
- Try http://127.0.0.1:7860/docs

**Slow generation:**
- Use GPU if available
- Reduce steps to 15
- Use faster sampler (Euler a)
- Consider smaller resolution

---

## 💡 Pro Tips

1. **Prompt Engineering:** Be specific! "cosmic nebula with purple and blue swirls" > "space"
2. **Negative Prompts:** Always include "text, watermark, people, faces"
3. **Consistency:** Use same model and settings for all videos
4. **Caching:** Save good images for reuse
5. **Batch Processing:** Generate all images first, then create videos

---

**Ready to create professional videos at zero cost!** 🚀
