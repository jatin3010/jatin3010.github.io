import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

export function measureBudget(distDir: string): { bytes: number; files: string[] } {
  const files = (readdirSync(distDir, { recursive: true }) as string[])
    .filter((f) => /\.(html|css|js|woff2)$/.test(f))
    .map((f) => f.replaceAll('\\', '/'));
  const bytes = files.reduce((sum, f) => sum + gzipSync(readFileSync(join(distDir, f))).length, 0);
  return { bytes, files };
}
