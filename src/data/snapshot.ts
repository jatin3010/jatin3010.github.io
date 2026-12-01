import type { RepoSnapshot } from './types.ts';

export interface GitHubRepoJson { name: string; private: boolean; description: string | null; homepage: string | null; topics?: string[]; pushed_at: string }

export function toSnapshot(repo: GitHubRepoJson, languages: Record<string, number>): RepoSnapshot {
  const isPrivate = repo.private;
  return {
    name: repo.name,
    isPrivate,
    description: isPrivate ? null : repo.description,
    homepage: isPrivate ? null : repo.homepage,
    topics: isPrivate ? [] : (repo.topics ?? []),
    languages: isPrivate ? [] : Object.entries(languages).sort((a, b) => b[1] - a[1]).map(([l]) => l),
    updatedAt: repo.pushed_at,
  };
}
