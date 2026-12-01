import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findMissingAssets, findPlaceholders } from './content-check.ts';

test('finds nested TODO strings with their paths', () => {
  expect(findPlaceholders({ a: 'ok', b: [{ c: 'TODO: photo' }] })).toEqual(['b.0.c']);
});

test('no placeholders → empty', () => {
  expect(findPlaceholders({ a: 'fine', b: ['x', 1, null] })).toEqual([]);
});

test('reports asset paths missing under publicDir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pub-'));
  mkdirSync(join(dir, 'images'));
  writeFileSync(join(dir, 'images', 'x.webp'), 'x');
  expect(findMissingAssets(['/images/x.webp', '/missing.webp'], dir)).toEqual(['/missing.webp']);
});
