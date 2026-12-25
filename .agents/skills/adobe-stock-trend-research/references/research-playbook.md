# Adobe Stock Trend Research Playbook

Reference templates for `adobe-stock-trend-research`. Load this file when running live web research, checking seasonal windows, or scoring niche opportunities.

## 1. Search Query Templates

Adapt `[YEAR]` and `[MONTH/SEASON]` to the current date:

- **Macro Visual Trends**:
  - `"Adobe Creative Trends" [YEAR] visual design motion`
  - `Shutterstock OR Freepik OR Envato design trends [YEAR] graphic vector motion`
  - `graphic design color texture trends [YEAR] packaging branding`
- **Buyer-Intent & Microstock Demand**:
  - `Adobe Stock best selling niches [YEAR] video vector`
  - `microstock high demand low competition keywords [NICHE]`
  - `motion graphics trends [YEAR] 9:16 vertical social media ads`
- **Seasonal Horizon (T+2 to T+3 Months)**:
  - `upcoming global holidays marketing calendar [TARGET_MONTH] [YEAR]`
  - `retail ecommerce campaigns [TARGET_SEASON] [YEAR] visual themes`
- **B2B & Industry Signals**:
  - `[INDUSTRY] marketing visual trends [YEAR] infographic UI` (e.g., AI/cybersecurity, green energy/ESG, fintech, digital health, creator economy)

## 2. Seasonal Lead-Time Calendar (Upload 8–12 Weeks Early)

| Current Month | Target Buyer Peak (T+2–3 Mo) | High-Demand Commercial Themes |
| :--- | :--- | :--- |
| **Jan – Feb** | Apr – May | Spring, Earth Day/ESG, Easter, Mother's Day, Graduation, Travel Kickoff |
| **Mar – Apr** | Jun – Jul | Summer, Pride, Father's Day, Outdoor/Festival, Mid-Year Sales, Sports |
| **May – Jun** | Aug – Sep | Back-to-School, EdTech, Autumn/Fall, Q3/Q4 Corporate Planning, Wellness |
| **Jul – Aug** | Oct – Nov | Halloween, Diwali, Cybersecurity Month, Black Friday/Cyber Monday, Thanksgiving |
| **Sep – Oct** | Dec – Jan | Christmas, Winter, Year-End Recap, New Year (no hardcoded year!), Fitness/Goals |
| **Nov – Dec** | Feb – Mar | Lunar New Year, Valentine's Day, Ramadan/Eid (check lunar date!), International Women's Day, Q1 Finance |

> Always verify lunar-calendar holidays (Ramadan, Eid, Lunar New Year, Diwali) for the exact current year via `search_web`.

## 3. Red Ocean vs. Blue Ocean Heuristic

| Dimension | Red Ocean (Avoid) | Blue Ocean (Target) |
| :--- | :--- | :--- |
| **Subject** | Generic blue tech particles, clichéd handshakes, flat generic hearts | Specific B2B workflows, tactile craft surfaces, modular UI widgets, localized cultural motifs |
| **Format** | Only standard 16:9 wallpaper loops | 9:16 vertical 4K Reels/Shorts, transparent isolated SVG heroes, 6-in-1 element packs, seamless PBR tiles |
| **Utility** | Visually busy center, hardcoded text/years | 30–50% clean copy space, Screen/Add black-screen overlays, countdown timers, editable SVG layers |
| **AI Vulnerability** | Photorealistic portraits/landscapes flooded by GenAI | Crisp editable vectors, mathematically seamless loops, artifact-free 19.4MP PBR textures, precision data UI |

## 4. 4-Point Opportunity Scoring Rubric (Max 20)

- **Commercial Urgency (1–5)**: `5` = active ad/corporate spend right now or peaking in 8–12 weeks; `1` = purely artistic/hobbyist.
- **Competition Gap (1–5)**: `5` = clear underserved sub-niche or format gap; `1` = flooded with thousands of identical assets.
- **Repeat-Sale Utility (1–5)**: `5` = multi-industry, text-free, modular building block; `1` = single-use or overly niche.
- **Non-AI Procedural Fit (1–5)**: `5` = our SVG/Lottie/WebGL2/PBR pipeline produces strictly superior, cleaner output than GenAI; `1` = requires live photography or complex human acting.

**Decision Threshold**:
- `17–20`: Priority Tier 1 (ideate immediately)
- `13–16`: Tier 2 (strong secondary or twist candidate)
- `< 13`: Drop / skip

## 5. Official Adobe Stock Category IDs (Quick Reference)

- `1` Animals | `2` Buildings & Architecture | `3` Business | `4` Drinks | `5` The Environment
- `6` States of Mind | `7` Food | `8` Graphic Resources | `9` Hobbies & Leisure | `10` Industry
- `11` Landscapes | `12` Lifestyle | `13` People | `14` Plants & Flowers | `15` Culture & Religion
- `16` Science | `17` Social Issues | `18` Sports | `19` Technology | `20` Transport | `21` Travel
