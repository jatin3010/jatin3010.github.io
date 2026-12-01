import { SITE_URL, GITHUB_OWNER } from './site.ts';
test('site constants', () => {
  expect(SITE_URL).toBe('https://jatin3010.github.io/');
  expect(GITHUB_OWNER).toBe('jatin3010');
});
