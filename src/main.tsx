import { createRoot, hydrateRoot } from 'react-dom/client';
import { QuickView } from './quickview/QuickView.tsx';
import { profile } from './data/profile.ts';
import { mergeProjects } from './data/projects.ts';
import { manualProjects } from './data/projects.manual.ts';
import snapshot from './data/projects.snapshot.json';

const root = document.getElementById('app')!;
const app = <QuickView profile={profile} projects={mergeProjects(snapshot, manualProjects)} />;

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
