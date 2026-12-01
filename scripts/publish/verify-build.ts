import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const contentDir = path.join(root, 'content', 'days');

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

function fail(msg: string): never { console.error(`[verify-build] ${msg}`); process.exit(1); }

if (!fs.existsSync(dist)) fail('dist/ not found. Run build first.');

const files = walk(dist);
const maps = files.filter((f) => f.endsWith('.map'));
if (maps.length) fail(`Source maps found: ${maps.map((f) => path.relative(dist, f)).join(', ')}`);

const envList = process.env.PUBLISHED_DAYS?.trim();
let publishedDays: number[] = [];
if (envList) {
  publishedDays = envList.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= 24);
} else {
  const cfg = fs.readFileSync(path.join(root, 'publish.config.ts'), 'utf8');
  const m = cfg.match(/publishedDays\s*:\s*\[([^\]]*)\]/);
  if (m) publishedDays = m[1].split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 1 && n <= 24);
}
const publishedSet = new Set(publishedDays);

for (let day = 1; day <= 24; day++) {
  if (publishedSet.has(day)) continue;
  const nn = String(day).padStart(2, '0');
  const patterns = [`day-${nn}`, `dia/${day}`, `"day":${day}`, `Día ${day}`, `Dia ${day}`];
  for (const file of files) {
    if (/\.(png|jpg|jpeg|webp|gif|mp3|mp4|woff2?|ico)$/i.test(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const pat of patterns) {
      if (text.includes(pat)) fail(`Possible unpublished-day leak for day ${nn} in ${path.relative(dist, file)} (pattern ${pat})`);
    }
  }
  const dayDir = path.join(contentDir, nn, 'assets');
  if (fs.existsSync(dayDir)) {
    for (const asset of walk(dayDir)) {
      const base = path.basename(asset);
      if (files.some((f) => path.basename(f) === base)) fail(`Unpublished asset filename leaked: ${base}`);
    }
  }
}
console.log(`[verify-build] OK. scanned=${files.length} published=[${[...publishedSet].sort((a,b)=>a-b).join(',')}]`);
