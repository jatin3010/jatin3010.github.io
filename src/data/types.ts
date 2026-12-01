export type MissionId = 'runway' | 'tower' | 'neon';
export interface RepoSnapshot { name: string; isPrivate: boolean; description: string | null; homepage: string | null; topics: string[]; languages: string[]; updatedAt: string }
export interface Screenshot { src: string; alt: string; width: number; height: number }
export interface ManualProject { slug: string; repo: string; title: string; client: string; need: string; result: string; tools?: string[]; liveUrl: string; showGithub: boolean; mission: MissionId; order: number; screenshots: Screenshot[] }
export interface Project extends Omit<ManualProject, 'tools'> { tools: string[]; githubUrl: string | null }
export interface Profile { name: string; role: string; intro: string; photo: Screenshot; skills: { group: string; items: string[] }[]; email: string; phone: string; links: { label: string; url: string }[]; resumeUrl: string; formAccessKey: string; analyticsCode: string }
