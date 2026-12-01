import { join } from 'node:path';
import { findMissingAssets, findPlaceholders } from '../src/data/content-check.ts';
import { profile } from '../src/data/profile.ts';
import { manualProjects } from '../src/data/projects.manual.ts';

const problems = [
  ...findPlaceholders({ profile, manualProjects }).map((p) => `placeholder: ${p}`),
  ...findMissingAssets(
    [profile.photo.src, profile.resumeUrl, '/og.png', ...(profile.analyticsCode ? ['/count.js'] : []), ...manualProjects.flatMap((p) => p.screenshots.map((s) => s.src))],
    join(import.meta.dirname, '..', 'public'),
  ).map((p) => `missing asset: ${p}`),
];
problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
