import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..', '..');
const outDir = path.join(root, 'src', '.generated');
const contentDir = path.join(root, 'content', 'days');

function getTodayBA(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

async function loadConfig() {
  const configPath = path.join(root, 'publish.config.ts');
  if (!fs.existsSync(configPath)) return { publishedDays: [] };
  const mod = await import(pathToFileURL(configPath).href);
  return mod.publishConfig ?? mod.default ?? { publishedDays: [] };
}

function resolvePublishedDays(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  const out = new Set<number>();
  for (const v of input) {
    if (Number.isInteger(v) && v >= 1 && v <= 24) out.add(v);
  }
  return [...out].sort((a, b) => a - b);
}

function ensureCleanDir(dir: string) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function dayFolder(day: number) { return String(day).padStart(2, '0'); }
function stripTestFlag(filePath: string) {
  let text = fs.readFileSync(filePath, 'utf8');
  text = text.replace(/\n\s*test\s*:\s*true\s*,?/g, '');
  fs.writeFileSync(filePath, text, 'utf8');
}

const config = await loadConfig();
const buildDateBA = process.env.BUILD_DATE_BA || getTodayBA();
const envList = process.env.PUBLISHED_DAYS?.trim();
const configuredDays = envList
  ? resolvePublishedDays(envList.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n)))
  : resolvePublishedDays(config.publishedDays);
const allowTest = process.env.INCLUDE_TEST_DAYS === '1';

ensureCleanDir(outDir);
fs.mkdirSync(path.join(outDir, 'days'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });

const publishedDays: number[] = [];
for (const day of configuredDays) {
  const folder = dayFolder(day);
  const srcDay = path.join(contentDir, folder);
  const srcIndex = path.join(srcDay, 'index.ts');
  if (!fs.existsSync(srcIndex)) {
    console.warn(`[publish] Missing content for configured day ${folder}, skipping`);
    continue;
  }
  const srcText = fs.readFileSync(srcIndex, 'utf8');
  const isTest = /\btest\s*:\s*true\b/.test(srcText);
  if (isTest && !allowTest) {
    console.warn(`[publish] Day ${folder} marked test, excluded from build`);
    continue;
  }
  const outDay = path.join(outDir, 'days', `day-${folder}`);
  copyDir(srcDay, outDay);
  stripTestFlag(path.join(outDay, 'index.ts'));
  const srcAssets = path.join(srcDay, 'assets');
  if (fs.existsSync(srcAssets)) copyDir(srcAssets, path.join(outDir, 'assets', `day-${folder}`));
  publishedDays.push(day);
}

const imports = publishedDays.map((d) => `import day${dayFolder(d)} from './days/day-${dayFolder(d)}/index.ts';`).join('\n');
const entries = publishedDays.map((d) => {
  const f = dayFolder(d);
  return `  { day: ${d} as const, kind: day${f}.kind, title: day${f}.title, route: '/dia/${d}' as const, content: day${f} },`;
}).join('\n');

const registry = `import type { PublishedRegistry } from '../domain/types';
${imports}

export const publishedRegistry: PublishedRegistry = {
  publication: {
    timezone: 'America/Argentina/Buenos_Aires',
    publishedThroughDay: ${publishedDays.length ? publishedDays[publishedDays.length - 1] : 0},
    buildDateBA: '${buildDateBA}',
  },
  days: [
${entries}
  ],
};
`;
fs.writeFileSync(path.join(outDir, 'published-registry.ts'), registry, 'utf8');
fs.writeFileSync(path.join(outDir, 'publication-meta.ts'), `export const publicationMeta = { timezone: 'America/Argentina/Buenos_Aires' as const, publishedDays: [${publishedDays.join(',')}] as const, buildDateBA: '${buildDateBA}' };
`, 'utf8');
console.log(`[publish] buildDateBA=${buildDateBA} configured=[${configuredDays.join(',')}] emitted=[${publishedDays.join(',')}] allowTest=${allowTest}`);
