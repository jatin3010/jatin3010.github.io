import { toSnapshot } from './snapshot.ts';

const pub = { name: 'a', private: false, description: 'd', homepage: 'https://x.y', topics: ['t'], pushed_at: '2026-01-01T00:00:00Z' };
const priv = { ...pub, private: true };

test('public repo keeps description, homepage, topics', () => {
  expect(toSnapshot(pub, { TypeScript: 1 })).toEqual({
    name: 'a', isPrivate: false, description: 'd', homepage: 'https://x.y', topics: ['t'], languages: ['TypeScript'], updatedAt: '2026-01-01T00:00:00Z',
  });
});
test('private repo nulls description and homepage, empties topics and languages', () => {
  expect(toSnapshot(priv, { TypeScript: 1 })).toMatchObject({ isPrivate: true, description: null, homepage: null, topics: [], languages: [] });
});
test('languages ordered by bytes, largest first', () => {
  expect(toSnapshot(pub, { CSS: 10, TypeScript: 300, JavaScript: 50 }).languages).toEqual(['TypeScript', 'JavaScript', 'CSS']);
});
test('output has exactly the RepoSnapshot keys', () => {
  expect(Object.keys(toSnapshot({ ...pub, extra: 1 } as typeof pub, {})).sort()).toEqual(['description', 'homepage', 'isPrivate', 'languages', 'name', 'topics', 'updatedAt']);
});
