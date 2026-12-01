import { GITHUB_OWNER } from '../site.ts';
import type { ManualProject, Project, RepoSnapshot } from './types.ts';

export function mergeProjects(snapshot: RepoSnapshot[], manual: ManualProject[]): Project[] {
  return [...manual]
    .sort((a, b) => a.order - b.order)
    .map((m) => {
      const repo = snapshot.find((r) => r.name === m.repo);
      if (!repo) throw new Error(`Unknown repo "${m.repo}" — run npm run sync-projects`);
      return {
        ...m,
        tools: m.tools ?? repo.languages,
        githubUrl: m.showGithub && !repo.isPrivate ? `https://github.com/${GITHUB_OWNER}/${m.repo}` : null,
      };
    });
}
