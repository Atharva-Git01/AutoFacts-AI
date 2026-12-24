# AutoFacts AI

AutoFacts AI is built to make a short upright video of computer-drawn pictures about a few facts, with a title, description and hashtags ready for you to upload by hand. The video has no voice, no music and no words on screen, so it is raw material for a creator or small business, not a finished post.

**Status:** unfinished prototype. The program installs and starts, but all 12 run records saved in this repository are marked "failed", so do not expect a finished video on the first try.

## What it does

- Writes 1 to 3 short facts and an opening line with a language model that runs on your own computer.
- Has other local models review the script and the upload text before going further.
- Draws one picture per fact and joins them into a 1080x1920 (9:16) silent MP4, 5 seconds per picture.
- Writes a title, description and 5 hashtags.
- Saves an upload sheet with the text and the steps for uploading in YouTube Studio. It does not upload anything.

Without a Perplexity key (a paid online search service), the topic comes from a built-in list of three, and a plain run picks the first one, "Black Holes". There is no command-line option to choose a topic. With a key, topics are fetched and checked online.

## How it works

```mermaid
flowchart TD
    A["Pick a topic"] --> B["LLaMA 3 writes the script"]
    B --> C["Script vote"]
    C --> D["ComfyUI draws one picture per fact"]
    D --> E["FFmpeg joins the pictures into a video"]
    E --> F["LLaMA 3 writes title, description, hashtags"]
    F --> G["Upload text vote"]
    G --> H["Qwen gives final approval"]
    H --> I["Upload sheet for manual upload"]
```

The code calls the review step a "council". This is how the votes really count with the default settings. The reviewers are language models answering from memory, with no web search or source lookup, so **check every fact yourself before publishing**.

**Script vote.** First, plain code rejects any script containing words such as "may" or "probably". Then three votes are counted and two approvals pass:

| Vote | What happens |
|---|---|
| LLaMA 3 | Always "approve". It is fixed in the code and nothing is evaluated. |
| DeepSeek R1 | Reads the facts and approves or rejects. |
| Qwen 2.5 | Reads the script for accuracy and safety and approves or rejects. |

Because one vote is already given, a script passes if **either** DeepSeek or Qwen approves. It is rejected only when both reject. The tie-breaker in the code can never be reached with these settings.

**Upload text vote.** One vote is a fixed list of clickbait phrases checked against the title, the other is Qwen. One approval is enough, so Qwen's rejection alone does not stop it.

**Final approval.** Qwen alone decides, and a rejection stops the run.

A rejected script or upload text is generated again up to 2 more times, then the run is flagged for manual review.

## Getting started

You need all of these:

1. [Node.js](https://nodejs.org) 18 or newer.
2. [FFmpeg](https://ffmpeg.org/download.html), available on your PATH.
3. [Ollama](https://ollama.com), running on port 11434, with these models:

```bash
ollama pull llama3:8b
ollama pull deepseek-r1:7b
ollama pull qwen2.5:7b-instruct
ollama pull phi3:mini
```

`phi3:mini` is used by the `test:ollama` and `test:council` checks, not by the main run.

4. [ComfyUI](https://github.com/comfyanonymous/ComfyUI), running at `http://127.0.0.1:8188`, with the file `v1-5-pruned-emaonly.safetensors` (Stable Diffusion 1.5) in its `models/checkpoints` folder. The model name is fixed in the code.

Then install and run:

```bash
git clone https://github.com/Atharva-Git01/AutoFacts-AI.git
cd AutoFacts-AI
npm install
npm start
```

Settings are optional. To change them, copy the example file first with `cp .env.example .env`.

A full run ends with "WORKFLOW COMPLETED SUCCESSFULLY" and leaves:

- the video in `output/videos/`
- the upload sheet in `output/upload-instructions/`, starting with `upload_001.txt`
- a record of the run in `data/workflow-results/`

If Ollama is not running, the run stops at script writing with "Ollama server is not running. Please start Ollama first."

## Configuration

| Variable | Purpose | Required |
|---|---|---|
| `OLLAMA_BASE_URL` | Ollama address | No |
| `OLLAMA_SCRIPT_MODEL`, `OLLAMA_FACT_MODEL`, `OLLAMA_SAFETY_MODEL`, `OLLAMA_ROUTER_MODEL` | Model names | No |
| `COMFY_API_URL`, `COMFY_TIMEOUT` | ComfyUI address and request time limit | No |
| `VIDEO_WIDTH`, `VIDEO_HEIGHT` | Size of the final video | No |
| `MIN_FACTS_PER_VIDEO`, `MAX_FACTS_PER_VIDEO` | Number of facts (default 1 to 3) | No |
| `COUNCIL_CONSENSUS_THRESHOLD` | Approvals needed for a script (default 2) | No |
| `MAX_REGENERATION_ATTEMPTS` | Retries after a rejection (default 2) | No |
| `BANNED_WORDS` | Words that block a script | No |
| `PERPLEXITY_API_KEY` | Online topic search | No |

Other entries in `.env.example` are left over from earlier versions.

## Checks

These are manual check scripts, not an automated test suite.

| Command | What it checks | Needs |
|---|---|---|
| `npm run test:ollama` | Each of the four models answers | Ollama |
| `npm run test:comfyui` | ComfyUI is reachable and lists its models | ComfyUI |
| `npm run test:video` | Makes a video from a fixed sample script | ComfyUI, FFmpeg |
| `npm run test:council` | Script, votes and upload text, without video | Ollama |
| `npm run test:e2e` | The whole run with a fixed topic | Everything |

## Project structure

```
src/workflow/   the steps of a run; main.js is the start point
src/llm/        model clients and the voting
src/image/      ComfyUI client
src/video/      joins pictures into a video
src/upload/     writes the upload sheet
data/           templates, run records and vote logs
```

## Limits

- **Past runs.** The 12 stored records ended in request errors, model time-outs, a model reply that could not be read, and code errors. They predate the recent setup repairs. A full run with the models has not been repeated since. Local models can be slow, and each model call gives up after 3 minutes.
- No voice, music, subtitles or on-screen text.
- No automatic YouTube upload.
- Topic repeat protection does not work: it reads a different file from the one it writes.
- A banned word in a generated fact ends the run instead of retrying. The check also matches inside longer words.
- A successful run writes its upload count into the tracked file `data/upload-log.template.json`.
- `npm run analytics` prints a report, but the run never records any figures into it.
- The `docs/` folder, the n8n workflow and the `.bat` helpers come from earlier stages and may not match the code. The n8n workflow is not usable as it is.
