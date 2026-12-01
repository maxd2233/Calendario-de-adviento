import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { getBAUnlockStatus, getBAYearMonthDay, getMsUntilDayUnlock, isDayUnlockedInBA } from '../../src/domain/publication.ts';

function run(cmd: string, env: Record<string, string>) {
  execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
}

const mkDate = (iso: string) => new Date(iso);
// BA is UTC-3, so 02:59:59Z is 23:59:59 previous BA day; 03:00:00Z is 00:00:00 BA.
assert.deepEqual(getBAYearMonthDay(mkDate('2026-12-01T02:59:59Z')), { year: 2026, month: 11, day: 30 });
assert.deepEqual(getBAYearMonthDay(mkDate('2026-12-01T03:00:00Z')), { year: 2026, month: 12, day: 1 });
assert.equal(isDayUnlockedInBA(1, mkDate('2026-12-01T02:59:59Z')), false);
assert.equal(isDayUnlockedInBA(1, mkDate('2026-12-01T03:00:00Z')), true);
assert.equal(getBAUnlockStatus(24, mkDate('2026-12-23T03:00:00Z')), 'before');
assert.equal(getBAUnlockStatus(24, mkDate('2026-12-24T03:00:00Z')), 'available');
assert.equal(getBAUnlockStatus(1, mkDate('2026-11-30T12:00:00Z')), 'before');
assert.equal(getBAUnlockStatus(1, mkDate('2027-01-01T12:00:00Z')), 'after-window');
assert.equal(getMsUntilDayUnlock(1, mkDate('2026-12-01T02:59:59Z')), 1000);
assert.equal(getMsUntilDayUnlock(1, mkDate('2026-12-01T03:00:00Z')), 0);
assert.equal(getMsUntilDayUnlock(24, mkDate('2026-12-01T03:00:00Z')), 23 * 24 * 60 * 60 * 1000);


const root = process.cwd();
const day2 = path.join(root, 'content', 'days', '02');
const createdDay2 = !fs.existsSync(day2);
fs.mkdirSync(day2, { recursive: true });
fs.writeFileSync(path.join(day2, 'index.ts'), "import type { DayContent } from '../../../domain/types';\nexport default { day: 2, kind: 'carta', title: 'Día 2', payload: { paragraphs: ['PRUEBA_NO_PUBLICAR'] } } satisfies DayContent;\n", 'utf8');
try {
  run('node --experimental-strip-types scripts/publish/generate-published-registry.ts', { PUBLISHED_DAYS: '1', BUILD_DATE_BA: '2026-12-02', INCLUDE_TEST_DAYS: '0' });
  run('npm run build', { PUBLISHED_DAYS: '1', BUILD_DATE_BA: '2026-12-02', INCLUDE_TEST_DAYS: '0' });
  const distFiles = fs.readdirSync(path.join(root, 'dist', 'assets'));
  const js = distFiles.filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(root, 'dist', 'assets', f), 'utf8')).join('\n');
  assert(!js.includes('PRUEBA_NO_PUBLICAR'));
  assert(!js.includes('day-02'));
  assert(!js.includes('/dia/2'));
  console.log('publication tests OK');
} finally {
  if (createdDay2) fs.rmSync(day2, { recursive: true, force: true });
}
