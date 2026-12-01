import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function findPlaceholders(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return value.startsWith('TODO:') ? [path] : [];
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => findPlaceholders(v, path ? `${path}.${k}` : k));
  }
  return [];
}

export const findMissingAssets = (paths: string[], publicDir: string): string[] =>
  paths.filter((p) => !existsSync(join(publicDir, p)));
