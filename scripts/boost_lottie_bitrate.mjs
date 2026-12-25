import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const FILES = [
  '02_production/batch_09/V30_esg_green_energy_dashboard_lottie_vertical_4k.mp4',
  '02_production/batch_09/V32_mindfulness_breathing_zen_lottie_vertical_4k.mp4',
  '02_production/batch_09/V33_cybersecurity_shield_radar_lottie_4k.mp4',
  '02_production/batch_09/V34_minimalist_10sec_countdown_timer_lottie_4k.mp4',
  '02_production/batch_10/V35_mobile_saas_ui_gesture_lottie_vertical_4k.mp4',
];

for (const rel of FILES) {
  const full = path.resolve(rel);
  const tmp = full.replace(/\.mp4$/, '.tmp35m.mp4');
  console.log(`\nUpgrading to 35 Mbps CBR: ${rel}`);
  const t0 = Date.now();
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i', full,
      '-an',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-b:v', '35M',
      '-minrate', '35M',
      '-maxrate', '35M',
      '-bufsize', '35M',
      '-x264-params', 'nal-hrd=cbr:force-cfr=1',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      tmp,
    ],
    { stdio: 'pipe' }
  );
  fs.renameSync(tmp, full);
  const mb = (fs.statSync(full).size / (1024 * 1024)).toFixed(2);
  console.log(`  DONE (${((Date.now() - t0) / 1000).toFixed(1)}s) -> ${mb} MB`);

  // Probe output
  try {
    execFileSync(ffmpegPath, ['-i', full], { stdio: 'pipe' });
  } catch (e) {
    const out = e.stderr.toString();
    const durLine = out.split('\n').find((l) => l.includes('Duration:')) || '';
    const strLine = out.split('\n').find((l) => l.includes('Video:')) || '';
    const audLine = out.split('\n').find((l) => l.includes('Audio:')) || 'None';
    console.log(`  ${durLine.trim()}`);
    console.log(`  ${strLine.trim()}`);
    console.log(`  Audio: ${audLine.trim()}`);
  }
}
console.log('\nAll 5 Lottie 4K videos upgraded to 35 Mbps CBR successfully!');
