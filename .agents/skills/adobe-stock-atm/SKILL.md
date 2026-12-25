---
name: adobe-stock-atm
description: >-
  Apply the ATM (Amati, Tiru, Modifikasi) reverse-engineering method to proven
  best-selling or "sold" Adobe Stock assets (from screenshots, Threads/IG
  microstock posts, or top-seller references) to create 5 legally distinct,
  100% Non-AI commercial variations. Use when the user shares a sold-asset
  screenshot, asks to ATM a reference, or wants to clone a winning commercial
  formula without triggering Similar Content or copyright issues.
---

# Adobe Stock ATM (Amati, Tiru, Modifikasi) Producer

Use this skill whenever the user shares a reference of a **proven selling / "sold" stock asset** (screenshot from `@microstock.indonesia`, Adobe Stock best-sellers, Shutterstock trends, etc.) and wants to turn that winning demand signal into a fresh, legally distinct, 100% Non-AI batch.

## Core ATM Rules (Zero Plagiarism, Zero Similar Content)

1. **Copy the Commercial Formula — NEVER the Exact Asset**:
   - Reverse-engineer *why* the buyer bought it (building-block utility, copy space, industry use case, neutral reusability, mood).
   - Never trace, copy-paste, or recreate an identical copyrighted layout, trademark, or exact photo.
2. **Mandatory 5-Way Diversification**:
   - Every ATM reference must expand into **3–5 distinct variations** so Adobe Stock never flags *Similar Content*.
   - Vary at least **3 dimensions** across every sibling asset: **Material/Subject**, **Geometry/Pattern**, **Color Palette**, and **Lighting/Mood**.
3. **100% Non-AI Production First**:
   - Route each ATM batch to the best pure-procedural Non-AI engine in this workspace:
     - **Material Textures & Surfaces** → `adobe-stock-texture-vector` (Mode A: 19.4 MP `5400×3600` PBR `.jpg`, upload as **Illustration**, AI **UNCHECKED**).
     - **Patterns, Maps, Diagrams, Frames** → `adobe-stock-texture-vector` (Mode B: `3000×2000` pure `.svg`, upload as **Vector**, AI **UNCHECKED**).
     - **UI Elements, Infographics, Utility Motion** → `adobe-stock-lottie-video` (4K 35 Mbps CBR `.mp4` + `.json`, AI **UNCHECKED**).
     - **Atmospheric / 3D Visuals** → `adobe-stock-3d-video` (4K `.mp4`, AI **UNCHECKED**).

## Procedure

### Step 1: AMATI (Analyze the Winning Signal)
Inspect the user's screenshot, link, or description and extract in 4 concise bullets:
- **Core Asset Type**: What is it? (e.g., industrial diamond-plate texture, minimalist UI widget, seasonal frame).
- **Why Buyers Pay for It**: What real-world commercial job does it solve? (poster backdrop, 3D material map, packaging, SaaS reel overlay).
- **Repeat-Sale Factor**: Why does it sell repeatedly? (neutral, text-free, multi-industry utility).
- **Overlap Check**: Read [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) to verify we have not already covered the exact same variations.

### Step 2: TIRU (Lock the Winning Blueprint)
Define the repeatable commercial blueprint:
- Target format & resolution (`5400×3600` PBR JPEG, `3000×2000` SVG, or 4K Lottie MP4).
- Target Adobe Stock file type (`Illustration`, `Vector`, or `Video`) & official numeric Category ID (`3`, `8`, `15`, `16`, `19`).
- Core buyer-intent keyword cluster (seed terms buyers actually type).

### Step 3: MODIFIKASI (Design 5 Distinct Commercial Variations)
Propose (or directly produce if the user already asked to execute) a **5-asset ATM Matrix** where:
- **Asset 1** = Closest upgraded commercial cousin of the winning reference (higher resolution, cleaner lighting, sharper detail).
- **Assets 2–5** = 4 adjacent high-demand commercial twists in the same buyer niche, each with a completely different pattern, material, and color palette.

### Step 4: Execute, 100% QC & Package
1. Hand off generation/rendering to the matching production skill (`adobe-stock-texture-vector`, `adobe-stock-lottie-video`, or `adobe-stock-3d-video`).
2. Generate the official Adobe Stock CSV (`03_metadata_csv/...csv` with `Filename,Title,Keywords,Category,Releases`, 5–11 word title, 28–35 high-intent keywords, numeric Category ID, blank Releases).
3. Append all assets to [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) with status `Ready_To_Upload` and tag the ATM inspiration in `Notes` (e.g. `ATM @microstock.indonesia diamond plate`).

### Step 5: Mandatory Adobe Stock Pre-Flight Audit (Before Final Handoff)
Before delivering any ATM batch to the user, run a strict **Adobe Stock Rejection-Proof Re-Check** across every single asset and fix any defect immediately:
1. **Technical Spec Gate (Hard Requirements)**:
   - **JPEG Textures/Illustrations**: `4 MP – 100 MP` (target `5400×3600` = `19.44 MP`), Baseline RGB JPEG, `< 45 MB`, zero banding.
   - **SVG Vectors**: Artboard `≥ 4 MP` (`3000×2000`), `< 45 MB`, zero `<text>`/font dependencies, zero embedded raster `<image>`.
   - **Videos**: `3840×2160` or `2160×3840`, `30 fps`, `10.00s`, `H.264 High`, `yuv420p`, `≥ 25–35 Mbps` bitrate (avoid "Video quality may be too low" bot warning), **0 audio streams**.
2. **100% Zoom Pixel-Crop Quality Gate (Anti-"Quality Issues" Rejection)**:
   - For every PBR `.jpg` batch, extract `900×900` native 1:1 crops (`ffmpeg -vf crop=900:900:...`) and inspect at `MediaResolution: "high"`.
   - Reject & re-render internally if ANY asset shows soft/airbrushed bevels, artificial repetitive scratch grids, blurry edges, JPEG artifacts, or color banding. Delete all temporary `qc_crop_*.png` files after passing.
3. **Anti-Similar-Content & IP Gate**:
   - Confirm all 5 variations have distinct geometry, material/subject, and color palette from each other and from [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv).
   - Confirm zero logos, trademarks, copyrighted shapes, or recognizable people/property (`Releases` = blank).
4. **Metadata & Classification Gate**:
   - Verify CSV header `Filename,Title,Keywords,Category,Releases`, 5–11 word natural title, 28–35 non-spammy buyer-intent keywords, and official numeric Category ID.
   - Explicitly specify the exact Adobe Stock upload settings (**Illustration** for PBR `.jpg`, **Vector** for `.svg`, **Video** for `.mp4`; **Generative AI: UNCHECKED**; **People/Property: No**).
5. **Honest Readiness Verdict**:
   - Report a pass/fail summary table for every asset. Never claim "100% guaranteed" (final review is always by human moderators), but guarantee **100% compliance with every official Adobe Stock technical, visual, legal, and metadata standard**—and never hand off an asset with an unfixed visual flaw.
