---
name: adobe-stock-trend-research
description: >-
  Research live Adobe Stock and microstock visual trends, buyer-intent demand,
  seasonal opportunities (8-12 weeks ahead), keyword gaps, and Blue Ocean niches
  across video, vector, and texture formats. Use when the user asks to research
  trends, scan the microstock market, find high-demand/low-competition niches,
  or gather market signals before creative ideation.
---

# Adobe Stock Trend Research Engine

Use this skill as **Stage 1** of the creative pipeline: gather real, evidence-backed market signals and produce a structured **Trend Intelligence Brief** that feeds directly into `adobe-stock-creative-ideation`.

## Core Principles

1. **Buyer-Intent First, Aesthetics Second**: Every trend must map to a real commercial purchase trigger (ad campaign, SaaS landing page, Reels/Shorts background, packaging, presentation deck, UI explainer).
2. **8–12 Week Seasonal Lead Time**: Always check upcoming global holidays, cultural events, retail peaks, and B2B quarters **2–3 months ahead** of the current date. Flag whether a trend is *Seasonal* or *Evergreen*.
3. **Blue Ocean Over Red Ocean**: Explicitly separate oversaturated clichés (high supply, generic keywords) from under-served commercial gaps (specific utility, 9:16 vertical, transparent isolated vectors, tactile PBR surfaces, B2B niches).
4. **100% Non-AI Feasibility Filter**: Only prioritize visual trends that can be produced cleanly and competitively via this workspace's Non-AI engines (`adobe-stock-3d-video`, `adobe-stock-lottie-video`, `adobe-stock-vector`, `adobe-stock-texture-vector`).
5. **Evidence Over Guesswork**: Always run live `search_web` queries. Never fabricate statistics or claim unverified search volumes.

## Procedure

### Step 1: Scope & Portfolio Baseline
1. Clarify the research lens from the user's prompt (e.g., broad monthly scan, specific seasonal window, specific industry like Fintech/ESG/Wellness, or specific format like Vector/Video/Texture). If broad, scan **1 Seasonal** + **2 Evergreen B2B/Design** pillars.
2. Read [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) to identify already-covered themes, asset types, and gaps so the research avoids duplicating existing inventory.

### Step 2: Live Multi-Angle Trend Scan
Run 3–5 focused `search_web` queries (see query templates and seasonal calendar in [research-playbook.md](./references/research-playbook.md)):
1. **Official Stock & Design Forecasts**: Adobe Creative Trends, Shutterstock/Getty/Freepik visual trends, Pantone/typography/color direction for the current year.
2. **Seasonal & Cultural Horizon (T+2 to T+3 Months)**: Upcoming global holidays, retail events, sports/culture moments, and corporate calendar milestones.
3. **Commercial Buyer Demand Signals**: What agencies, marketers, YouTubers, and SaaS teams are actively buying (e.g., 9:16 vertical motion, clean UI/data explainers, tactile craft textures, isolated vector packs).
4. **Niche & Long-Tail Keyword Angles**: Specific commercial use cases with lower supply than broad 1–2 word head terms.

### Step 3: Filter & Score Opportunities
Evaluate each candidate trend against the **4-Point Blue Ocean Filter** (rubric in [research-playbook.md](./references/research-playbook.md)):
- **Commercial Urgency (1–5)**: Do buyers have budget and recurring need for this?
- **Competition Gap (1–5)**: Is there a clear angle not flooded by generic AI spam?
- **Repeat-Sale Utility (1–5)**: Can multiple industries reuse it (text-free, clean copy space, modular)?
- **Non-AI Procedural Fit (1–5)**: Can our WebGL2 / Lottie / SVG / PBR engines beat AI quality here (crisp geometry, editable vectors, seamless loops, zero artifacts)?

Drop anything scoring `< 13/20` or dominated by generic AI photorealism.

### Step 4: Output the Trend Intelligence Brief
Present a crisp, scannable brief (and optionally save to `01_planning/trends/<YYYY-MM-DD>_<slug>_trend_brief.md` if the user wants it archived):

1. **Research Snapshot**: Date, seasonal target window (`T+2–3 months`), and focus scope.
2. **Top 3–5 High-Potential Trend Signals**: For each trend, list:
   - **Signal & Evidence**: What is rising and why now.
   - **Target Buyer & Use Case**: Who buys it and where it gets used.
   - **Red Ocean Trap (Avoid)**: What generic/oversaturated visuals to skip.
   - **Blue Ocean Angle (Target)**: The specific under-served commercial gap.
   - **Best Asset Formats**: Recommended engine(s) (`3d-video`, `lottie-video`, `vector`, `texture-vector`) & aspect ratio (`16:9`, `9:16`, `3000x2000 SVG`, `5400x3600 PBR`).
   - **Seed Long-Tail Keywords & Category ID**: 5–8 buyer-intent keywords + Adobe Stock numeric Category ID.
   - **Score**: `X/20` (Urgency / Gap / Utility / Engine Fit).
3. **Handoff Block for Creative Ideation**: Summarize the #1–#3 strongest trend briefs in a compact bullet block so the user can immediately pass them to `adobe-stock-creative-ideation`.

## Validation Gate
Before finishing, verify:
- Every trend is grounded in live `search_web` findings (not stale assumptions).
- Portfolio overlap with `portfolio_tracker.csv` was checked.
- Every recommended trend explicitly names a **Red Ocean trap to avoid** and a **Blue Ocean gap to target**.
- Output stays focused on **market intelligence** (do not jump into full asset batch specs yet—leave concept transformation to `adobe-stock-creative-ideation`).
