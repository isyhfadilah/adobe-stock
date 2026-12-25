---
name: adobe-stock-texture-vector
description: >-
  Generate 100% Non-AI procedural high-resolution PBR material textures (19.4MP
  5400x3600 JPEG via WebGL2) and pure geometric scalable vectors (3000x2000 SVG)
  for Adobe Stock, complete with mandatory 100% pixel-crop QC and SEO metadata
  CSV packaging. Use when the user asks to produce commercial building-block
  textures (metal, marble, terrazzo, concrete, wood, linen), seamless patterns,
  topographic maps, or non-AI Adobe Stock Illustrations/Vectors.
---

# Adobe Stock Procedural PBR Texture & Pure Vector Producer

Use this skill to rapidly produce evergreen, high-repeat-sale **building-block textures** (`.jpg`, 19.4 MP) and **pure scalable vectors** (`.svg`) that are **100% Non-AI** (pure procedural math/geometry — do **not** check "Created using generative AI tools" on Adobe Stock).

## Core Strategy (Building-Block Philosophy)

- **Simple, Repeatable Utility > Complex Art**: Focus on versatile surface materials and clean vector foundations that designers reuse across posters, packaging, 3D mockups, branding, and corporate decks (industrial metals, stone/marble/terrazzo, concrete, wood grain, paper/linen, seamless geometric patterns, topographic contours, blueprint grids).
- **Anti-Similar-Content Rule**: Always read [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) first. Every item in a batch (`PXX` for PBR `.jpg`, `SXX` for pure `.svg`) must have a **distinct material/pattern, geometry, and color palette** from existing assets and sibling items.
- **Zero Text / Zero IP**: Never embed text, fonts, brand marks, or recognizable property.

## Technical Standards

### Mode A: High-Res Procedural PBR Textures (`.jpg`)
- **Resolution**: `5400 × 3600` (`19.44 MP`, 3:2 DSLR ratio, `deviceScaleFactor: 1`), JPEG Baseline `quality: 97` (~2.5–5 MB, well inside Adobe Stock's 4–100 MP and 45 MB limits).
- **PBR Sharpness Rules (Anti-Soft / Anti-CG Look)**:
  - Use tight finite-difference normal sampling (`eps = 0.002–0.003`, never `>= 0.008`) so embossed bevels, seams, and pores stay **razor-sharp at 100% zoom**.
  - Use crisp narrow bevel transitions (e.g., `smoothstep(1.0, 0.84, d)`) and tight contact Ambient Occlusion at recessed seams.
  - Use organic multi-scale surface micro-grain (high-frequency brushed grain + FBM patina); **avoid** repetitive multi-angle straight grid scratch overlays that look artificial at 100% zoom.
  - Always apply filmic tone rolloff (`col = col / (1.0 + col * 0.20)`) and per-pixel dithering (`(hash21(gl_FragCoord.xy) - 0.5) / 255.0`) to prevent color banding.
- **Output Path**: `02_production/photo_batch_XX/PXX_<slug>_texture.jpg` (reference [render_textures_batch01.mjs](../../../scripts/render_textures_batch01.mjs)).

### Mode B: Pure Scalable Vectors (`.svg`)
- **Artboard**: Minimum `4 MP` (`viewBox="0 0 3000 2000"`, `width="3000"`, `height="2000"`).
- **Clean Vector Rules**: Pure closed SVG geometry (`<path>`, `<rect>`, `<circle>`, `<polygon>`), **zero `<text>` elements**, **zero `<image>` raster embeds**, **zero `<filter>` raster blur dependencies**, clean grouping, file size < 45 MB.
- **Output Path**: `02_production/vector_batch_XX/SXX_<slug>_vector.svg`.

## Mandatory Procedure

1. **Check Portfolio**: Read [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) to determine the next `Photo_Batch_XX` / `Vector_Batch_XX` and next asset IDs (`PXX` / `SXX`), avoiding overlap.
2. **Generate & Render**:
   - For PBR `.jpg`: Write `scripts/render_textures_batchXX.mjs` (WebGL2 + Puppeteer `pipe: true`, `--enable-webgl --ignore-gpu-blocklist`) with CLI ID filter support (`node scripts/render_textures_batchXX.mjs P01`) and render all items.
   - For `.svg`: Write `scripts/generate_vectors_batchXX.mjs` and render PNG previews for visual QC (keep previews outside upload list or delete after QC).
3. **Mandatory 100% Pixel-Crop Visual QC**:
   - Inspect every rendered image via `read_file`.
   - For PBR `.jpg` textures, extract a native **`900×900` 1:1 pixel crop** (`ffmpeg -vf crop=900:900:2250:1350`) on key items and inspect at `MediaResolution: "high"` to verify zero soft/airbrush edges, zero banding, and crisp micro-detail.
   - Fix and re-render any item that looks soft or artificial at 100% zoom, then **delete all temporary `qc_crop_*.png` files** before finishing.
4. **Metadata CSV & Tracker**:
   - Create `03_metadata_csv/photo_batch_XX.csv` (or `vector_batch_XX.csv`) with exact header `Filename,Title,Keywords,Category,Releases` (5–11 word title, 28–35 high-intent keywords, official numeric Category ID `8` = Graphic Resources, blank Releases).
   - Append all assets to [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) with status `Ready_To_Upload`.
5. **Upload Reminder**:
   - **File Type on Adobe Stock**: Select **Illustration** for procedural PBR `.jpg` (or **Vector** for `.svg`) — never *Photo*.
   - **Created using generative AI tools**: **UNCHECKED**.
   - **Recognizable people or property**: **No**.
