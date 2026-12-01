import type { ManualProject } from './types.ts';

const todo = {
  title: 'TODO: title', client: 'TODO: client', need: 'TODO: need', result: 'TODO: result',
  liveUrl: 'TODO: liveUrl', showGithub: false, screenshots: [],
};

export const manualProjects: ManualProject[] = [
  { ...todo, slug: 'rise-academy', repo: 'rise-academy', mission: 'neon', order: 1 },
  { ...todo, slug: 'gicw', repo: 'gicw-website', mission: 'runway', order: 2 },
  { ...todo, slug: 'ifdc', repo: 'ifdcglobal', mission: 'runway', order: 3 },
  { ...todo, slug: 'sixdigit', repo: '6digit', mission: 'tower', order: 4 },
];
