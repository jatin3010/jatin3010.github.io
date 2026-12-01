import { buildHead, buildSitemap, buildRobots } from './head.ts';
import { profile } from '../data/profile.ts';
import { mergeProjects } from '../data/projects.ts';
import { manualProjects } from '../data/projects.manual.ts';
import snapshot from '../data/projects.snapshot.json';
import { SITE_URL } from '../site.ts';

const projects = mergeProjects(snapshot, manualProjects);
const html = buildHead(profile, projects, SITE_URL);
const ld = (h: string) => JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(h)![1]);

test('canonical and og:url equal SITE_URL', () => {
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
  expect(html).toContain(`property="og:url" content="${SITE_URL}"`);
});
test('og:image is SITE_URL + og.png', () => {
  expect(html).toContain('content="https://jatin3010.github.io/og.png"');
});
test('JSON-LD parses; Person name Jatin Sharma, url SITE_URL, 4 CreativeWork items', () => {
  const [person, list] = ld(html)['@graph'];
  expect(person).toMatchObject({ '@type': 'Person', name: 'Jatin Sharma', url: SITE_URL });
  expect(person.sameAs.every((u: string) => u.startsWith('http'))).toBe(true);
  expect(list.itemListElement.map((i: any) => i.item['@type'])).toEqual(Array(4).fill('CreativeWork'));
});
test('escapes </script> in JSON-LD', () => {
  const evil = buildHead({ ...profile, name: 'x</script><b>' }, projects, SITE_URL);
  expect(evil).not.toContain('</script><b>');
  expect(ld(evil)['@graph'][0].name).toBe('x</script><b>');
});
test('no TODO text in the head', () => expect(html).not.toContain('TODO'));
test('no analytics script while analyticsCode is a TODO', () => {
  expect(buildHead({ ...profile, analyticsCode: 'TODO: x' }, projects, SITE_URL)).not.toContain('goatcounter');
});
test('no analytics script when analyticsCode is empty', () => {
  expect(buildHead({ ...profile, analyticsCode: '' }, projects, SITE_URL)).not.toContain('goatcounter');
});
test('analytics script once analyticsCode is set', () => {
  const h = buildHead({ ...profile, analyticsCode: 'jatin' }, projects, SITE_URL);
  expect(h).toContain('data-goatcounter="https://jatin.goatcounter.com/count"');
  expect(h).toContain('src="/count.js"');
});
test('sitemap lists SITE_URL; robots points to sitemap', () => {
  expect(buildSitemap(SITE_URL)).toContain(`<loc>${SITE_URL}</loc>`);
  expect(buildRobots(SITE_URL)).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
});
