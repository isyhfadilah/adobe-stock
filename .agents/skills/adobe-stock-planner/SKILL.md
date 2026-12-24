---
name: adobe-stock-planner
description: >-
  Plan commercial Adobe Stock video batches, seasonal calendars (2-3 months ahead),
  Blue Ocean niches (9:16 vertical, utility overlays, countdowns, B2B infographics),
  and anti-Similar-Content diversification. Use when the user wants to plan a new
  batch, brainstorm high-demand commercial themes, audit portfolio performance, or
  decide what to produce next.
---

# Adobe Stock Commercial Batch Planner

Use this skill to design high-converting, low-competition Adobe Stock video batches before rendering.

## Core Strategy Rules

1. **Seasonal Timing (2–3 Months Ahead)**:
   - Plan seasonal themes 8–12 weeks before peak demand (e.g., Lunar New Year / Valentine / Ramadan in Nov–Jan; Summer/Travel in Mar–Apr; Back-to-School/Autumn in Jun–Jul; Halloween/Black Friday/Christmas/New Year in Aug–Oct).
   - Never hardcode year numbers (e.g., avoid "2027") inside visuals so assets sell every year.
2. **Blue Ocean > Red Ocean**:
   - Balance generic 16:9 abstract backgrounds with higher-intent, lower-competition formats:
     - **Vertical 9:16 (2160×3840 4K)** for Instagram Reels, TikTok, YouTube Shorts, and mobile ads.
     - **Utility Motion Assets**: 10-second countdown timers, black-screen light-leak/confetti overlays (for Screen/Add blend mode), glitch/HUD transitions.
     - **Specific B2B & Explainer Niches**: fintech/candlestick charts, medical ECG, cybersecurity HUD, ESG/green energy data, 4-step workflows.
3. **Zero Text / Clean Copy Space**:
   - Keep visuals text-free with 30–50% clean copy space so global buyers can add localized text, fonts, and logos.
4. **Anti-Similar-Content Rule**:
   - Check [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) before proposing new concepts.
   - Every clip in a batch must have a **completely distinct color palette, mood, and composition** from existing assets and from sibling clips in the same batch.

## Procedure

1. **Audit Current Portfolio**: Read [portfolio_tracker.csv](../../../04_tracking/portfolio_tracker.csv) to check current batch number (`Batch_XX`), asset IDs (`VXX`), covered themes, and any rejected/approved patterns.
2. **Live Market & Trend Research**: Use `search_web` to check:
   - Upcoming global holidays, cultural events, and commercial campaigns **2–3 months from the current date**.
   - Current Adobe Stock / stock-video visual trends and high-demand buyer needs (e.g., Reels/Shorts 9:16 demand, corporate/AI/ESG themes, utility overlays).
   - High-intent long-tail keyword angles with lower competition than generic broad terms.
3. **Propose 3–5 Distinct Video Concepts**: Specify for each:
   - Asset ID & filename (`VXX_<slug>_4k.mp4` or `_vertical_4k.mp4`)
   - Aspect ratio (`16:9` 3840×2160 or `9:16` 2160×3840)
   - Production engine (`adobe-stock-3d-video` for cinematic 3D/shaders/bokeh OR `adobe-stock-lottie-video` for crisp vector infographics/UI)
   - Target buyer use case, primary long-tail keyword angle, & Adobe Stock Category ID (`3` Business, `8` Graphic Resources, `15` Culture and Religion, `16` Science, `19` Technology)
4. **Handoff**: Once approved by the user, save/update the plan in `01_planning/` and hand off to `adobe-stock-3d-video` or `adobe-stock-lottie-video`.
