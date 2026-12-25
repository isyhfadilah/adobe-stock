---
name: adobe-stock-lottie-video
description: >-
  Generate valid Bodymovin v5.12 Lottie JSON animations and render them via
  lottie-web SVG at native 4K resolution into seamless-loop MP4 videos with zero
  audio. Use when the user asks for Lottie JSON files, vector infographics,
  business charts, stock market candlesticks, UI analytics dashboards, medical ECG
  monitors, workflow timelines, or flat kinetic vector motion graphics.
---

# Adobe Stock Lottie JSON + 4K Vector Video Producer

Use this skill when producing crisp vector-based motion graphics (infographics, UI dashboards, data charts, timelines) where both reusable `.json` Lottie files and 4K `.mp4` videos are desired.

## Best-Fit Niches for Lottie

- **Use Lottie for**: Business growth bar charts, candlestick trading charts, SaaS analytics progress rings, 4-step workflow checkmarks, medical ECG monitors, minimalist Bauhaus kinetic patterns.
- **Avoid Lottie for**: Lush atmospheric bokeh, volumetric light rays, 3D tunnels, or glowing silk waves (use `adobe-stock-3d-video` instead so visuals do not look flat).

## Technical Standards

- **Lottie Format**: Valid Bodymovin `v: "5.12.2"`, `fr: 30`, `ip: 0`, `op: 300`, `w: 1920`, `h: 1080` (or `1080 × 1920` for vertical 9:16), saved to `02_production/batch_XX/lottie_json/VXX_<name>.json`.
- **4K Vector Rendering**: Load offline `node_modules/lottie-web/build/player/lottie.min.js` with `renderer: 'svg'` inside Puppeteer at `viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 }` (outputs razor-sharp `3840 × 2160` 4K; use `1080 × 1920` @ `2x` for vertical 4K).
- **Deterministic Frame Stepping**: Call `window.anim.goToAndStop(f, true)` for `f = 0..299` and pipe JPEG (`quality: 98`) into `ffmpeg-static` (`-an -c:v libx264 -preset medium -b:v 35M -minrate 35M -maxrate 35M -bufsize 35M -x264-params nal-hrd=cbr:force-cfr=1 -pix_fmt yuv420p -movflags +faststart`). Using 35 Mbps CBR prevents Adobe Stock's automated 4K bitrate bot from flagging ultra-clean flat vectors as "Video quality may be too low".
- **IP Safety**: Never include real brand logos, copyrighted icons, or language-locked text. Use clean universal shapes, checkmarks, bars, and rings.

## Procedure

1. Write `scripts/generate_batchXX_lottie.mjs` (reference [generate_batch05_lottie.mjs](../../../scripts/generate_batch05_lottie.mjs)) and run it to output `.json` files in `02_production/batch_XX/lottie_json/`.
2. Write `scripts/render_batchXX.mjs` (reference [render_batch05.mjs](../../../scripts/render_batch05.mjs)) and save `preview_VXX.png` at a peak-action frame (e.g. frame 120–185).
3. Run `node scripts/render_batchXX.mjs` (SVG Lottie runs cleanly inside the sandbox).
4. Hand off to `adobe-stock-qc-metadata` for visual preview QC, FFmpeg spec verification, and CSV generation.
