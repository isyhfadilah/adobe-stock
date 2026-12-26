# Graphic Design Sense & Vector Craft Standards

Reference playbook for `adobe-stock-vector`. Consult this whenever art-directing a new vector batch so every SVG achieves **agency-grade editorial illustration quality** rather than generic programmatic clipart.

## 1. The 5-Step Art Direction Pre-Check (Before Coding)

Before writing a single `<path>`, define:
1. **Focal Hierarchy**: What is the 1st thing the eye sees (Hero Mass), 2nd (Secondary Accent), and 3rd (Micro-Detail)?
2. **Silhouette Test**: If filled with solid black, is the shape unmistakable, dynamic, and balanced?
3. **Optical Centering**: Align by *visual weight* (not raw bounding-box math)—top-heavy or asymmetric objects need subtle offset compensation so they feel grounded on the `3000×2000` canvas.
4. **Material Story**: What physical material is this?
   - *Matte Ceramic / Paper*: soft 2-stop warm gradients, subtle fluted lines or deckle folds, zero harsh white glare.
   - *Brushed Brass / Gold*: 3-stop metallic gradient (`#FAE088` → `#D6A136` → `#9A6B16`) + crisp highlight edge.
   - *Optical Glass / Liquid*: translucent radial/linear tint + 2 diagonal white specular bars (`opacity="0.55–0.80"`).
   - *Satin Ribbon / Fabric*: flowing S-curve tails, folded inner shadow creases, soft rounded knot.
5. **White-Canvas Pop**: Ensure every light-colored edge (cream, ivory, blush, yellow) is framed by a crisp tinted dark ink stroke so it never washes out on Adobe Stock's `#ffffff` preview.

## 2. 3-Tier Stroke Weight Hierarchy (`3000×2000` Artboard)

| Tier | Purpose | Recommended Stroke Width |
| :--- | :--- | :---: |
| **Tier 1 — Primary Silhouette** | Outer body contours, main chassis, vase/box/shield perimeter | `9–11px` |
| **Tier 2 — Secondary Structure** | Sub-parts, petals, ribbon bands, buttons, tabs, handles | `5–7.5px` |
| **Tier 3 — Micro-Craft Detail** | Leaf veins, dashed stitching, etched glass lines, coin ridges, creases | `2.5–4.5px` |

> Always set `stroke-linejoin="round"` and `stroke-linecap="round"` on organic, lifestyle, and editorial vectors to prevent ugly miter spikes.

## 3. Tinted Ink & 60-30-10 Palette Discipline

- **Ban Pure Black (`#000000`) Outlines**: Pure black looks harsh and cheap on warm editorial art. Pick a dark ink tinted toward your palette's dominant temperature:
  - Warm Botanical / Floral / Craft: `#3A242D` (Deep Plum) or `#3B251B` (Dark Espresso)
  - Corporate / Fintech / Tech: `#1A2533` (Deep Slate Navy) or `#1F2A33` (Charcoal Teal)
  - Nature / ESG / Organic: `#24382C` (Deep Forest Pine)
- **60-30-10 Ratio**:
  - `60%` Calm Dominant Base (warm ivory, slate navy, sage, cream porcelain)
  - `30%` Supporting Secondary Tone (terracotta, blush, muted teal, dusty lavender)
  - `10%` High-Contrast Accent Pop (burnished gold, mimosa yellow, coral, emerald)

## 4. Anti-Clipart Red Flags (Reject & Fix During Gate 2 QC)

If a QC preview exhibits any of these, **fix it before handoff**:
- **Floating / Disconnected Parts**: Flower blooms with no stems, hanging chains not touching their anchor, handles not seated into the vessel body.
- **Awkward Tangents**: Two edges barely kissing instead of clearly overlapping or clearly separated.
- **Primitive Stick-Figure Look**: Unrefined raw circles/rectangles with zero bevels, zero curvature, and zero surface detail.
- **Flat Lifeless Fills**: Single solid colors on large hero masses without directional gradient modeling or highlight/shadow planes.
- **Inconsistent 6-in-1 Pack**: Elements in a 3×2 pack having wildly different stroke weights, scales, or unrelated color palettes.
