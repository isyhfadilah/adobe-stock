# Adobe Stock Pro Production System

Sistem kerja produksi rutin **10–15 aset komersial/minggu** (~2–3 jam/minggu) dengan strategi **Dual-Engine**:
- **Engine 1 — Commercial AI Video (3–5 klip/minggu)**: nilai jual tinggi, fokus ke *slow-motion / subtle motion* bebas artefak.
- **Engine 2 — Commercial AI Image (7–10 gambar/minggu)**: bangun volume cepat dengan workflow AI + Upscayl di niche *evergreen* & *seasonal*.

---

## Struktur Folder
- `.agents/skills/` — 4 Skill modular otomatis yang dibaca oleh agent di workspace ini:
  - `adobe-stock-planner` — Riset niche Blue Ocean, kalender musiman, & perencanaan batch (16:9 & 9:16).
  - `adobe-stock-3d-video` — Render video Cinematic 3D WebGL2/Canvas 4K (seamless loop, 0 audio).
  - `adobe-stock-lottie-video` — Generate Lottie JSON v5.12 + render 4K vector infographic/UI MP4.
  - `adobe-stock-qc-metadata` — QC visual & FFmpeg, generate CSV resmi Adobe Stock (`, ` & Category ID), update tracker, & convert CSV multi-platform.
- `01_planning/` — Roadmap 30 hari, kalender musiman, dan batch prompt siap pakai.
- `02_production/` — Tempat menaruh hasil gambar/video per batch untuk QC sebelum upload.
- `03_metadata_csv/` — File CSV metadata siap upload massal ke Adobe Stock Contributor.
- `04_tracking/` — Log upload, status approval/rejection, dan tracking penjualan.

---

## Alur Kerja Mingguan (2–3 Jam/Minggu)

1. **Pilih Batch & Generate (60–90 menit)**
   - Ambil brief/prompt dari `01_planning/roadmap_30_hari.md`.
   - Generate 10–15 gambar (pilih 7–10 terbaik) + 5–8 video (pilih 3–5 paling mulus).
2. **Upscale & Finishing (30 menit)**
   - **Gambar**: Upscale dengan **Upscayl** (minimal 4000px sisi terpanjang, cek zoom 100% agar tidak terlalu *over-sharpened* / plastik).
   - **Video**: Pastikan minimal **1080p (1920x1080)** atau **4K (3840x2160)**, durasi **6–10 detik**, **hapus audio**, simpan format **MP4 (H.264)**.
3. **Quality Control (QC) (15 menit)**
   - Taruh file di `02_production/batch_XX/` dan minta bantuan review sebelum upload.
   - Buang aset yang ada *flicker*, *morphing*, jari/tekstur aneh, atau buram.
4. **Generate Metadata CSV & Upload (15–30 menit)**
   - Buat file CSV di `03_metadata_csv/` (Format: `Filename,Title,Keywords,Category,Releases`).
   - Upload file ke Adobe Stock → klik **Upload CSV** → centang **"Created using generative AI tools"** → Submit.
   - Catat ke `04_tracking/portfolio_tracker.csv`.

---

## Checklist Wajib Lolos Kurasi VIDEO AI di Adobe Stock

Video AI paling sering ditolak karena **Technical Issues** atau **Quality Issues**. Pastikan semua poin ini terpenuhi sebelum upload:

- [ ] **Resolusi & Ketajaman**: Minimal **1920×1080 (Full HD)** atau **3840×2160 (4K)**. **PENTING**: Jangan *stretch/resize* paksa 720p menjadi 4K di editor biasa karena hasilnya tetap terlihat burem di zoom 100%. **1080p yang tajam jauh lebih aman lolos dibanding 4K yang burem.** Gunakan alur **Image-to-Video (I2V)** dari gambar tajam + output native 1080p, dan ekspor dengan bitrate tinggi (minimal 15–25 Mbps untuk 1080p).
- [ ] **Durasi**: Minimal **5 detik** (idealnya **6–10 detik**). Video < 5 detik otomatis ditolak.
- [ ] **Frame Rate (FPS)**: Standar **24, 25, 29.97, 30, atau 60 fps**.
- [ ] **Format & Codec**: **MP4 (H.264)** atau **MOV (ProRes 422)**, bitrate cukup tinggi agar tidak muncul *banding*/kotak kompresi.
- [ ] **Audio**: **Wajib hapus/buang audio track sepenuhnya** (bukan cuma dikecilin volumenya). Audio bawaan AI (seperti Veo) sangat sering memicu penolakan **Intellectual Property Refusal** karena tidak bisa diverifikasi bebas hak cipta.
- [ ] **Bebas Watermark (Anti Intellectual Property Refusal)**: Cek pojok kanan bawah video hasil Veo/AI! Jika ada tulisan/logo **`Veo`** (sekecil apa pun), moderator akan otomatis menolak dengan alasan **Intellectual Property Refusal**. Pastikan pakai output tanpa watermark atau crop rapi dengan tetap menjaga minimal **1920×1080**.
- [ ] **Anti Similar Content**: Maksimal **1 klip/gambar terbaik per konsep** dalam satu batch. Jangan upload 2–3 variasi warna/komposisi yang hampir sama (misal 2 matcha powder, 2 air biru, atau 2 krim merah sekaligus).
- [ ] **Bebas Artefak AI**:
  - Tidak ada objek yang tiba-tiba berubah bentuk (*morphing*) di detik terakhir.
  - Tidak ada kedipan tekstur (*flickering*) pada background.
  - Gerakan lambat & stabil (*slow motion / subtle camera push / static tripod*).
  - Hindari wajah manusia & jari tangan dulu sampai *workflow* stabil.
- [ ] **Label Generative AI**: Wajib centang *"Created using generative AI tools"* saat submit.

---

## Rumus SEO Adobe Stock (Anti-Spam, High-Intent)

1. **Title (5–10 kata)**: Langsung sebutkan objek + konteks/kegunaan di 3–5 kata awal. Hindari *"Macro close-up of..."* atau *"A video of..."*.
2. **Keywords (25–35 kata relevan)**:
   - **Urutan 1–10 (Paling Krusial)**: Kata utama yang juga ada di Title + kata dengan volume pencarian tinggi.
   - **Single words prioritas**: Hindari mengulang kata yang sama berkali-kali.
   - **Campuran**: Objek + Use Case (`skincare, advertising, background, copy space, luxury`) + Nuansa (`minimalist, clean, slow motion`).
   - **Tanpa filler AI**: Buang kata seperti `overlapping food`, `light reflections`, `blurred background`, `horizontal`.
