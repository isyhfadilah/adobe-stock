---
name: adobe-stock-qc-metadata
description: >-
  Perform visual and technical quality control on rendered 4K videos, generate
  official Adobe Stock upload CSV metadata (with numeric Category IDs and
  buyer-intent SEO keywords), convert metadata for multi-platform distribution
  (Shutterstock, Pond5, Freepik, Vecteezy), and update portfolio_tracker.csv. Use
  after rendering any batch or when preparing metadata CSVs for upload.
---

# Adobe Stock QC, SEO Metadata CSV & Multi-Platform Packager

Use this skill after every render batch (or when auditing/converting existing videos for upload).

## Step 1: Technical Verification (FFmpeg)

Run `ffmpeg-static -i` on every rendered `.mp4` in `02_production/batch_XX/` and verify:
- Resolution is `3840x2160` (16:9) or `2160x3840` (9:16)
- Frame rate is `30 fps` (progressive)
- Duration is `00:00:10.00` (minimum 5s required by Adobe Stock)
- Codec is `h264 (High)`, pixel format `yuv420p`
- **Zero audio streams** (no `Stream #0:1: Audio` line)

## Step 2: Visual QC

Inspect every `preview_VXX.png` using `read_file`. Check for:
- No particle clustering, banding, clipping, or edge artifacts
- Clean, readable copy space
- 100% distinct from previous batches in [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv)
- If any defect is found, fix and re-render that clip before delivering.

## Step 3: Adobe Stock Metadata CSV Rules

Save to `03_metadata_csv/batch_XX_videos.csv` with exact header:
`Filename,Title,Keywords,Category,Releases`

- **Title (`≤ 70 characters` ideal)**: Concise, natural, descriptive phrasing. Put primary subject & use case first. Never start with *"A video of..."* or *"Macro close-up of..."*, never end with redundant format words (`Video`, `4K`, `Vector`, `SVG`), and never use ALL CAPS, hardcoded years, or brand/trademark names.
- **Keywords**: **28–35 unique relevant keywords** (max 49), separated by **comma + space (`, `)** inside double quotes.
  - **Top 10 keywords**: Highest buyer-search relevance + must mirror the Title (Adobe weights the first 10 keywords highest).
  - **1–2 words per keyword**: Prefer clean single words and concise 2-word phrases (avoid 3–4 word stuffed phrases).
  - **Zero trademarks / brands / apps / artists**: NEVER include brand, platform, or app names (`whatsapp`, `instagram`, `tiktok`, `youtube`, `canva`, `figma`, `pantone`, `apple`, etc.) in Titles or Keywords.
  - **Zero repetition / format spam**: Do not repeat root nouns or technical format words (`vector`, `svg`, `eps`, `4k video`) unnecessarily, and never include AI filler (`overlapping`, `horizontal`, `blurred background`).
- **Category (MUST be official numeric ID)**:
  - `3` = Business
  - `8` = Graphic Resources (Abstract backgrounds, motion graphics, overlays)
  - `15` = Culture and Religion (Ramadan, Eid, Christmas, New Year, Lunar New Year)
  - `16` = Science (Medical, ECG, lab, data science)
  - `19` = Technology (AI, cyber, globe, digital network, SaaS UI)
- **Releases**: Leave blank (no recognizable people or property).

## Step 4: Tracker Update & Submission Checklist

1. Append all batch files to [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) with status `Ready_To_Upload`.
2. Remind the user of upload settings:
   - Upload only `.mp4` files (never `preview_*.png` or `lottie_json/`).
   - Click **Upload CSV** and select `batch_XX_videos.csv`.
   - **Created using generative AI tools**: **UNCHECKED** (pure procedural motion graphics).
   - **Recognizable people or property**: **No**.

## Optional: Multi-Platform CSV Conversion

When the user asks to distribute existing approved videos to **Shutterstock, Pond5, Freepik, or Vecteezy**, convert the existing `03_metadata_csv/batch_*.csv` files into each platform's required column format (e.g., Shutterstock `Filename,Description,Keywords,Categories,Editorial,Mature content,Illustration`) without re-rendering any videos.
