import { mergeProjects } from './projects.ts';
import type { ManualProject, RepoSnapshot } from './types.ts';

const snap = (name: string, isPrivate: boolean, languages: string[]): RepoSnapshot =>
  ({ name, isPrivate, description: null, homepage: null, topics: [], languages, updatedAt: '2026-01-01T00:00:00Z' });
const manual = (repo: string, order: number, extra: Partial<ManualProject> = {}): ManualProject => ({
  slug: repo, repo, title: repo, client: 'c', need: 'n', result: 'r', liveUrl: 'https://example.com/',
  showGithub: true, mission: 'runway', order, screenshots: [], ...extra,
});
const rise = snap('rise-academy', false, ['TypeScript', 'JavaScript']);
const gicw = snap('gicw-website', true, ['PHP']);
const riseManual = manual('rise-academy', 1);
const gicwManual = manual('gicw-website', 2);

test('only manual (allow-listed) projects, sorted by order', () => {
  const out = mergeProjects([rise, gicw, snap('jatin3010', false, [])], [gicwManual, riseManual]);
  expect(out.map((p) => p.repo)).toEqual(['rise-academy', 'gicw-website']);
});

test('private repo never gets a githubUrl, even if showGithub', () => {
  expect(mergeProjects([gicw], [gicwManual])[0].githubUrl).toBeNull();
});

test('public repo with showGithub gets its URL', () => {
  expect(mergeProjects([rise], [riseManual])[0].githubUrl).toBe('https://github.com/jatin3010/rise-academy');
});

test('manual tools override snapshot languages', () => {
  expect(mergeProjects([rise], [manual('rise-academy', 1, { tools: ['Next.js', 'Supabase'] })])[0].tools).toEqual(['Next.js', 'Supabase']);
});

test('falls back to snapshot languages when tools missing', () => {
  expect(mergeProjects([rise], [riseManual])[0].tools).toEqual(['TypeScript', 'JavaScript']);
});

test('unknown repo fails loudly', () => {
  expect(() => mergeProjects([], [riseManual])).toThrow('Unknown repo "rise-academy" — run npm run sync-projects');
});
