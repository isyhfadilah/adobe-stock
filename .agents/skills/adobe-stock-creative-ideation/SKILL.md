---
name: adobe-stock-creative-ideation
description: >-
  Transform raw trend research or microstock market signals into original,
  non-cliché, high-converting, 100% Non-AI Adobe Stock asset concepts using
  structured creative thinking frameworks (First Principles, Anti-Cliché
  Inversion, Lateral Cross-Pollination, SCAMPER). Use after trend research or
  whenever the user wants to brainstorm fresh creative angles, break out of
  generic stock ideas, and design production-ready video, vector, or texture
  concepts.
---

# Adobe Stock Creative Thinking & Ideation Engine

Use this skill as **Stage 2** of the creative pipeline: take a **Trend Intelligence Brief** (from `adobe-stock-trend-research`) or any raw trend/theme from the user, and apply disciplined creative thinking to generate **original, commercially sharp, anti-cliché Adobe Stock concepts** ready for production.

## Core Creative Mindset Rules

1. **Originality Inside Commercial Constraints**: Creative does not mean weird or unusable. The highest-selling stock assets are **unexpectedly fresh in execution yet instantly useful to a busy designer or video editor**.
2. **Kill the First Idea**: The first visual that pops into mind for any trend is the same cliché 10,000 other contributors are uploading. Always surface the obvious clichés first, then systematically invert or transcend them.
3. **Think in Systems & Building Blocks**: Designers buy *components* they can assemble—isolated heroes, 6-in-1 packs, seamless tiles, screen-blend overlays, clean copy-space backdrops, and modular UI loops.
4. **Zero Similar-Content DNA**: Every concept in a generated set must differ across at least **3 dimensions**: Subject/Metaphor, Material/Visual Style, Color Palette, Composition/Format, or Buyer Use Case.
5. **100% Non-AI Native Thinking**: Design *for* the strengths of procedural code—crisp Bézier vectors, mathematical symmetry, kinetic typography-free UI motion, seamless loops, and high-res tactile PBR surfaces.

## Procedure

### Step 1: Ingest the Trend Signal
Extract the core inputs from the user's trend brief (or ask 1 brief clarifying question if no trend/topic was provided):
- **Trend / Theme**: What is the rising wave?
- **Buyer Job-to-Be-Done (JTBD)**: What exact problem is the buyer trying to solve?
- **Portfolio Check**: Briefly verify [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) so new concepts expand—not repeat—existing assets.

### Step 2: Run the 4-Stage Creative Thinking Pipeline
Apply these four lenses sequentially (detailed prompts & matrices in [creative-frameworks.md](./references/creative-frameworks.md)):

1. **First Principles Deconstruction**:
   - Strip away surface buzzwords. Ask: *What emotion, function, or visual metaphor actually sells here?* (e.g., "AI trend" → buyer actually needs *trustworthy precision, clarity, speed, human-centric warmth*—not another glowing blue robot brain).
2. **Anti-Cliché Inversion**:
   - List the **Top 3–5 Overused Clichés** for this trend and explicitly ban them.
   - Flip at least one axis: *Dark tech → Warm tactile organic*, *Busy full-frame → Ultra-minimal negative space*, *Static flat → Kinetic micro-interaction*, *16:9 landscape → 9:16 mobile-first*.
3. **Lateral Cross-Pollination (`Trend × Style × Utility`)**:
   - Collide the trend with an unexpected material, era, or functional format to create a fresh Blue Ocean angle (e.g., *Fintech Growth × Risograph Tactile Paper × 6-in-1 Vector Pack*, or *Ramadan Warmth × Architectural Brass & Volumetric Light × 9:16 Vertical Copy-Space Loop*).
4. **Microstock SCAMPER Refinement**:
   - Apply 2–3 high-leverage SCAMPER moves (**Substitute** palette/material, **Combine** into a 6-in-1 pack or utility bundle, **Adapt** to 9:16 vertical or Screen-blend overlay, **Eliminate** text/years for global evergreen reuse) to sharpen each raw idea into a commercial product.

### Step 3: Commercial Viability & Rejection-Proof Stress Test
Filter ideas down to the **Top 4–6 Strongest Concepts**. Every surviving concept must pass all 5 gates:
- **Copy Space / Utility Gate**: 30–50% clean text-safe space OR transparent isolated / seamless-tile / Screen-blend utility.
- **Anti-Similar-Content Gate**: Clearly distinct from sibling concepts and existing `portfolio_tracker.csv` entries.
- **Zero Legal / Year-Lock Gate**: No trademarks, logos, recognizable faces, or hardcoded years (`2026`/`2027`).
- **Engine Fit Gate**: Mapped cleanly to one production skill:
  - `adobe-stock-3d-video` (4K WebGL2 / 3D Canvas looping MP4, 16:9 or 9:16)
  - `adobe-stock-lottie-video` (4K vector infographics, UI widgets, charts, countdowns)
  - `adobe-stock-vector` (3000×2000 editable SVG: isolated heroes, 6-in-1 packs, diagrams)
  - `adobe-stock-texture-vector` (19.4MP 5400×3600 PBR JPEG surfaces & geometric patterns)
- **Buyer Instant-Clarity Gate**: A buyer scrolling thumbnails at 200px width understands what it is and how to use it in `< 2 seconds`.

### Step 4: Output the Creative Concept Deck
Present the final concepts cleanly:

1. **Deconstruction & Clichés Banned**: 3–5 concise bullets showing the JTBD insight and what generic tropes were eliminated.
2. **Creative Concept Cards (4–6 Distinct Concepts)**: For each concept include:
   - **Concept Title & Creative Twist**: Name + the lateral/SCAMPER angle that makes it stand out.
   - **Target Engine & Format**: Exact workspace skill + aspect ratio / spec.
   - **Visual Blueprint**: Composition, material/style, lighting/motion, color palette (with hex vibe), and copy-space / utility layout.
   - **Buyer Use Case & Thumbnail Hook**: Who buys it and why it pops at thumbnail size.
   - **Primary Long-Tail Keyword Angle & Category ID**.
3. **Recommended Production Priority**: Rank top 1–3 concepts to produce first (highest commercial ROI × fastest clean execution) and offer direct handoff to `adobe-stock-planner` or the target production skill.

## Validation Gate
Before finishing, verify:
- No cliché or generic stock filler survived into the final concept list.
- All concepts are genuinely diverse (not 5 color-swaps of the same idea).
- Every concept maps cleanly to an existing Non-AI production skill in this workspace.
- Every concept is text-free, year-free, and commercially usable worldwide.
