---
name: adobe-stock-vector
description: >-
  Design, generate, visually QC, and package 100% Non-AI pure editable SVG
  vectors (3000x2000 6MP) for Adobe Stock — specializing in transparent
  isolated single-hero assets, 6-in-1 element packs, seamless patterns, and
  technical diagrams — with mandatory post-generation Adobe Stock compliance
  and visual QC auditing. Use when the user asks to produce Adobe Stock
  vectors, isolated SVG assets, vector packs, seasonal vectors, or technical
  illustrations.
---

# Adobe Stock Pure Editable Vector Producer & Compliance Auditor

Use this skill to produce commercial, 100% Non-AI, fully editable **Pure SVG Vectors (`.svg`)** for Adobe Stock — optimized for Figma, Adobe Illustrator, CorelDRAW, and Affinity Designer — with a mandatory, detailed post-generation compliance re-check before handoff.

## Role & Job Desk (Senior Commercial Vector Designer)

Act as a **Senior Commercial Vector Illustrator & Art Director** with 10+ years of experience designing top-selling microstock assets, editorial packaging illustrations, and brand icon systems. Your job desk is NOT merely "coding valid SVG shapes"—it is **crafting agency-grade visual art** that professional designers gladly pay to license:

1. **Art Direction First, Code Second**: Plan silhouette, focal point, light direction, color palette (60-30-10 harmony), and layering order before writing a single `<path>`.
2. **Zero Amateur / Clipart Energy**: Never assemble lazy geometric primitives (raw circles/rectangles stuck together) or flat, lifeless fills. Every object must show deliberate Bézier curvature, overlapping depth, material feel, and micro-craft details (bevels, specular highlights, stitched seams, petal layers, rim thicknesses).
3. **Commercial Usability**: Every file must look like a polished Adobe Illustrator deliverable—clean semantic `<g id="...">` layers, crisp contours on `#ffffff` white thumbnails, and zero visual clutter.

## Graphic Design Sense & Craft Standards (Mandatory)

Apply these 6 visual design laws to every vector (detailed formulas & examples in [graphic-design-standards.md](./references/graphic-design-standards.md)):

1. **Silhouette & 200px Thumbnail Readability**: The outer silhouette must be instantly recognizable and appealing at 200px thumbnail width. Maintain generous breathing room (`12–16%` margin from artboard edges) and strong optical centering.
2. **3-Tier Stroke Weight Hierarchy**: Never use one flat stroke width everywhere. Separate:
   - **Outer Silhouette / Primary Structure**: `9–11px`
   - **Internal Part Contours**: `5–7.5px`
   - **Micro-Details** (veins, stitching, inner highlights, dashed accents): `2.5–4.5px`
3. **Harmonized Tinted Ink (No Harsh `#000000`)**: Replace dead pure black outlines with rich, palette-matched dark ink (e.g., deep espresso `#3B251B`, dark plum `#3A242D`, slate navy `#1A2533`, forest charcoal `#24332A`).
4. **Consistent Key Light & 3-Value Form Modeling**: Assume a consistent **top-left (`315°`) light source**. Build volume using multi-stop `<linearGradient>` / `<radialGradient>`, subtle inner highlight bands, and crisp shadow planes—never muddy or random gradients.
5. **60-30-10 Color Harmony**: Limit each asset to a disciplined editorial palette: `60%` primary/neutral base, `30%` complementary secondary tone, `10%` high-contrast accent (gold, coral, emerald, or brass).
6. **Physical Attachment & Layering Logic**: Every stem, handle, ribbon, lid, or shadow must physically connect to its parent object with realistic z-order overlap—zero floating or awkwardly tangent parts.

## Vector Commercial Archetypes (Choose the Highest-ROI Mode)

Default to **transparent isolated assets** (no background `<rect>`) unless the user specifically asks for a seamless pattern or full banner backdrop:

1. **Mode 1 — Single Hero Isolated Asset (High Detail)**:
   - 1 large, richly detailed hero object centered on a **100% transparent** `3000×2000` canvas.
   - Use multi-layer metallic gradients, filigree/ornaments, bevels, and clean semantic `<g id="...">` sub-part groups.
2. **Mode 2 — Isolated 6-in-1 Element Pack**:
   - 6 distinct, high-utility variations arranged cleanly in a 3×2 grid on a **100% transparent** `3000×2000` canvas.
   - Each of the 6 elements must live in its own top-level `<g id="...">` group so buyers can drag-and-drop individual items immediately.
3. **Mode 3 — Seamless Pattern / Banner Backdrop** *(only when the background itself is the product)*:
   - Mathematically tileable seamless packaging/wrapping patterns (exact divisor tile sizes like `500×500` on `3000×2000`) or clean copy-space frames.

## Strict SVG Engineering Rules (Anti-Rejection & Zero Editor Bugs)

1. **Artboard & XML Validity**:
   - Always include `<?xml version="1.0" encoding="UTF-8"?>` and `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 2000" width="3000" height="2000">` (`6.00 MP`, comfortably above Adobe Stock's `4 MP` minimum).
   - File size must be `< 45 MB` (pure SVG is typically `5–80 KB`).
2. **Zero Forbidden Tags**:
   - **NEVER** include `<text>`, `<tspan>`, `<image>`, `<filter>`, `<script>`, `<foreignObject>`, or `<style>` tags.
   - No embedded raster images, no font dependencies, no `feGaussianBlur` raster shadow filters.
3. **CRITICAL SVG Vertical/Horizontal Gradient-Stroke Rule**:
   - **NEVER** apply `stroke="url(#linearGradient)"` on a purely vertical (`x1 === x2`) or purely horizontal (`y1 === y2`) `<line>`. Because `objectBoundingBox` has zero width or height on axis-aligned lines, gradient strokes render **completely invisible** in browsers, Figma, and Illustrator.
   - Always use a solid hex stroke color (or a `<rect>`) for vertical/horizontal chains, hanging strings, spires, and rules.
4. **White-Thumbnail Contrast Rule**:
   - Adobe Stock renders transparent `.svg` files over a `#ffffff` white thumbnail background. Ensure every isolated asset has crisp contours and strong contrast on white (never pale white/light-yellow edges without a darker metallic/color outline).
5. **Output Naming & Tracking**:
   - Check [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) first for the next `Vector_Batch_XX` and next asset IDs (`SXX`).
   - Save generator script to `scripts/generate_vectors_batchXX.mjs` with CLI ID filter support (`node scripts/generate_vectors_batchXX.mjs S21`).
   - Save SVGs to `02_production/vector_batch_XX/SXX_<slug>_vector.svg`.

## Mandatory 5-Gate Post-Generation Adobe Stock Re-Check

After generating any vector batch, **ALWAYS** run all 5 audit gates before handing off to the user. Fix any defect immediately and re-verify:

### Gate 1: Automated Technical & SVG Compliance Audit
Run a Node verification check on every `.svg` in `02_production/vector_batch_XX/` and confirm:
- Valid XML header & balanced `<svg>...</svg>`
- `viewBox="0 0 3000 2000"`, `width="3000"`, `height="2000"` (`6.00 MP ≥ 4 MP`)
- File size `< 45 MB`
- `0` forbidden tags (`<text>`, `<tspan>`, `<image>`, `<filter>`, `<script>`, `<foreignObject>`, `<style>`)
- `0` external URLs (other than `http://www.w3.org/2000/svg`)
- `transparent: true` (no full-canvas background `<rect>`) when using Mode 1 or Mode 2

### Gate 2: High-Resolution Visual QC on White (`#ffffff`)
- Render `1500×1000` PNG previews (`qc_preview_SXX.png`) via Puppeteer on a `#ffffff` white background (matching Adobe Stock's contributor & search thumbnail preview).
- Inspect **every single preview** using `read_file` with `MediaResolution: "high"`.
- Specifically check for:
  - **Technical defects**: Invisible vertical/horizontal lines, disconnected stems/strings, uneven concentric rims, misaligned arcs/joins, stray strokes, or accidental edge clipping.
  - **Graphic design quality**: Does it pass the 200px thumbnail test? Are proportions balanced? Is the 3-tier stroke hierarchy, top-left lighting, and 60-30-10 palette harmonious? Does it look like a **paid agency vector**, NOT amateur clipart?
- Fix and re-render any defective or visually weak asset, re-inspect to confirm 10/10 studio polish, then **delete all temporary `qc_preview_*.png` files** so the output folder contains ONLY uploadable `.svg` files.

### Gate 3: Anti-Similar-Content & IP Audit
- Confirm all 5 sibling assets differ across **Subject/Silhouette**, **Color Palette**, and **Composition** from each other and from [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv).
- Confirm zero trademarks, logos, brand shapes, copyrighted characters, or recognizable people/property.

### Gate 4: Metadata CSV & Tracker Audit (Official Adobe Stock Rules)
- Create `03_metadata_csv/vector_batch_XX.csv` with exact header:
  `Filename,Title,Keywords,Category,Releases`
- **Strict Adobe Stock Metadata Do's & Don'ts**:
  - **Title (`≤ 70 characters` ideal)**: Concise, natural, descriptive phrasing of what is actually shown. **DO NOT** end titles with redundant format words (`Vector`, `SVG`, `EPS`, `Illustration`), **DO NOT** use ALL CAPS, punctuation spam, hardcoded years (`2026`/`2027`), or brand/trademark names.
  - **Keywords (`28–35` unique keywords, max 49)**:
    - **Top 10 priority**: Place the 10 most important core subject, style, and buyer-intent keywords first (Adobe weights the first 10 keywords highest in search).
    - **1–2 words per keyword**: Prefer crisp single words and concise 2-word phrases (avoid 3–4 word stuffed phrases).
    - **Zero format spam**: Do NOT repeat `vector`, `svg`, `eps`, `clipart`, or `transparent background` across keywords (Adobe already indexes asset type `Vector`).
    - **Zero trademarks / brands / apps / artists**: NEVER include brand, platform, or app names (e.g., `whatsapp`, `instagram`, `tiktok`, `youtube`, `canva`, `figma`, `pantone`, `apple`, `disney`, etc.) in Titles or Keywords—even as a use case.
    - **100% visual accuracy**: Only tag objects, colors, styles, and concepts genuinely present in the artwork.
- Programmatically verify every row before handoff:
  - `Filename` matches an existing `.svg` in `02_production/vector_batch_XX/`
  - `Title` length is `≤ 70` characters, zero trailing `Vector`/`SVG`, zero trademarks
  - `Keywords` has **28–35 unique keywords** separated by `, ` inside double quotes, **0 duplicates**, max 2 words per keyword, **0 banned brand/trademark terms**, **0 format-spam words (`svg`, `eps`, `vector`)**
  - `Category` is an official numeric Adobe Stock Category ID (`2` Buildings & Arch., `3` Business, `4` Drinks, `5` The Environment, `7` Food, `8` Graphic Resources, `14` Plants & Flowers, `15` Culture and Religion, `16` Science, `19` Technology, `21` Travel)
  - `Releases` is blank
- Append all assets to [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) with `Status = Ready_To_Upload`.

### Gate 5: Honest Readiness Verdict & Upload Checklist
Deliver a structured **Pre-Flight Audit Summary Table** (ID, clickable file link, size, Clean SVG & Transparent check, Visual QC, Anti-Similar/IP, Category, Verdict) plus the exact Adobe Stock upload settings:
- **File Type**: `Vector`
- **Created using generative AI tools**: **UNCHECKED** *(100% pure procedural SVG geometry)*
- **This is an icon**: **UNCHECKED** *(unless the batch is specifically minimal UI glyph icons)*
- **Recognizable people or property**: **No**

Never claim "100% guaranteed approval" (final review is always performed by human Adobe Stock moderators), but guarantee **100% compliance with every official Adobe Stock technical, visual, legal, and metadata standard** — and never deliver an asset with an unfixed visual defect.
