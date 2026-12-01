import { findMissingAssets, findPlaceholders } from '../src/data/content-check.ts';
import { profile } from '../src/data/profile.ts';
import { manualProjects } from '../src/data/projects.manual.ts';

const problems = [
  ...findPlaceholders({ profile, manualProjects }).map((p) => `placeholder: ${p}`),
  ...findMissingAssets(
    [profile.photo.src, profile.resumeUrl, '/og.png', ...manualProjects.flatMap((p) => p.screenshots.map((s) => s.src))],
    new URL('../public', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  ).map((p) => `missing asset: ${p}`),
];
problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
