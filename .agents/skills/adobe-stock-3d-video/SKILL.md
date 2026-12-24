---
name: adobe-stock-3d-video
description: >-
  Build and render studio-grade 4K Cinematic 3D Motion Graphics videos (WebGL2
  shaders or 3D Canvas engines) via Puppeteer and ffmpeg-static into seamless-loop
  MP4 files with zero audio. Use when the user asks to produce cinematic 3D videos,
  tunnels, globes, soundwaves, volumetric light rays, bokeh, silk waves, seasonal 3D
  backgrounds, countdowns, or 9:16 vertical 4K motion graphics.
---

# Adobe Stock Cinematic 3D 4K Video Renderer

Use this skill to render broadcast/After-Effects-grade 4K seamless-loop MP4 videos using Node.js, `puppeteer-core`, local Chrome/Edge, and `ffmpeg-static`.

## Non-Negotiable Technical Standards

- **Resolution**:
  - Horizontal 16:9: `3840 × 2160` (`deviceScaleFactor: 1`)
  - Vertical 9:16 (Reels/TikTok): `2160 × 3840` (`deviceScaleFactor: 1`)
- **Frame Rate & Duration**: `30 fps`, exact `300 frames` (`10.00 seconds`).
- **Seamless Loop**: Drive all motion by normalized time `t = f / TOTAL_FRAMES` (`0.0` to `1.0`) using periodic trig (`sin(t * TAU * int)`, `cos(t * TAU * int)`) and integer wrap speeds so frame 0 and frame 300 connect seamlessly.
- **Encoding**: H.264 High (`libx264`, `-preset medium`, `-crf 16`, `-pix_fmt yuv420p`, `-movflags +faststart`).
- **Zero Audio (`-an`)**: Always strip audio streams to prevent Adobe Stock Intellectual Property Refusals.
- **Zero Watermark / Zero AI Artifacts**: Pure procedural rendering — do **not** mark as Generative AI on Adobe Stock.

## Visual Quality Standards (Anti-Flat, Anti-Glitch)

1. **Cinema Lighting & Depth**: Use additive glow (`globalCompositeOperation = 'lighter'` or additive WebGL accumulation), volumetric falloff, multi-depth parallax, and ACES-like tone rolloff (`col = col / (1.0 + col * 0.4)`).
2. **Zero Color Banding**: Always add subtle per-pixel dithering in WebGL fragment shaders (`(hash(gl_FragCoord.xy + fract(u_t * 100.0)) - 0.5) / 255.0`).
3. **Zero Particle Clustering**: Never rely on fragile high-frequency `sin(i * large)` GLSL hashes for particle positions; use golden-ratio quasirandom sequences (`PHI1 = 0.61803398875`, `PHI2 = 0.32471795724`) or Canvas 2D deterministic arrays.
4. **Preview Frame**: Always save `preview_VXX.png` at mid-clip (e.g. frame 150) for mandatory visual QC.

## Procedure

1. Create output directory `02_production/batch_XX/` and script `scripts/render_batchXX.mjs` modeled on [render_batch07.mjs](../../../scripts/render_batch07.mjs) or [render_batch08.mjs](../../../scripts/render_batch08.mjs).
2. Always include fail-fast FFmpeg stdin error handling:
   `ff.stdin.on('error', (err) => { console.error(err.message); process.exit(1); });`
3. Launch Puppeteer with `pipe: true` and `--enable-webgl --ignore-gpu-blocklist`.
4. Run `node scripts/render_batchXX.mjs` in the sandbox first; if headless Chrome fails due to Windows sandbox restrictions, retry with `BypassSandbox: true`.
5. After rendering finishes, immediately invoke the `adobe-stock-qc-metadata` skill to inspect every `preview_VXX.png`, verify FFmpeg stream metadata, and generate the upload CSV.
