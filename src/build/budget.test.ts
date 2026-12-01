import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { measureBudget } from './budget.ts';

test('measureBudget sums gzip sizes of html/css/js/woff2 only', () => {
  const dir = mkdtempSync(join(tmpdir(), 'budget-'));
  mkdirSync(join(dir, 'assets'));
  const a = 'a'.repeat(5000);
  const b = 'b{}'.repeat(900);
  writeFileSync(join(dir, 'index.html'), a);
  writeFileSync(join(dir, 'assets', 'x.css'), b);
  writeFileSync(join(dir, 'assets', 'pic.webp'), 'z'.repeat(9999));
  const r = measureBudget(dir);
  expect(r.files.sort()).toEqual(['assets/x.css', 'index.html']);
  expect(r.bytes).toBe(gzipSync(a).length + gzipSync(b).length);
});
