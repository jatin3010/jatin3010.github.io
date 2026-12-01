import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { GITHUB_OWNER } from '../src/site.ts';
import { manualProjects } from '../src/data/projects.manual.ts';
import { toSnapshot } from '../src/data/snapshot.ts';

const gh = (path: string) => JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8' }));

const snapshot = [...new Set(manualProjects.map((p) => p.repo))].map((repo) => {
  try {
    return toSnapshot(gh(`repos/${GITHUB_OWNER}/${repo}`), gh(`repos/${GITHUB_OWNER}/${repo}/languages`));
  } catch {
    console.error(`gh failed for ${repo} — run "gh auth status"`);
    process.exit(1);
  }
}).sort((a, b) => a.name.localeCompare(b.name));

writeFileSync(new URL('../src/data/projects.snapshot.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n');
