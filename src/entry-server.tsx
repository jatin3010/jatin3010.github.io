import { renderToString } from 'react-dom/server';
import { QuickView } from './quickview/QuickView.tsx';
import { profile } from './data/profile.ts';
import { mergeProjects } from './data/projects.ts';
import { manualProjects } from './data/projects.manual.ts';
import snapshot from './data/projects.snapshot.json';
import { buildHead, buildSitemap, buildRobots } from './seo/head.ts';
import { SITE_URL } from './site.ts';

const projects = mergeProjects(snapshot, manualProjects);

export const render = (): string => renderToString(<QuickView profile={profile} projects={projects} />);
export const head = (): string => buildHead(profile, projects, SITE_URL);
export const sitemap = (): string => buildSitemap(SITE_URL);
export const robots = (): string => buildRobots(SITE_URL);
