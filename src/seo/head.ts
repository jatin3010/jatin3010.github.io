import type { Profile, Project } from '../data/types.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function buildHead(profile: Profile, projects: Project[], siteUrl: string): string {
  const title = `${profile.name} — ${profile.role}`;
  const intro = profile.intro.startsWith('TODO:') ? '' : ` ${profile.intro}`;
  const description = `${profile.name}, ${profile.role.toLowerCase()}. Recent launches: ${projects.map((p) => p.title).join(', ')}.${intro}`;
  const image = `${siteUrl}og.png`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: profile.name,
        url: siteUrl,
        jobTitle: profile.role,
        sameAs: profile.links.map((l) => l.url).filter((u) => u.startsWith('http')),
      },
      {
        '@type': 'ItemList',
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'CreativeWork', name: p.title, url: p.liveUrl, description: p.need },
        })),
      },
    ],
  };
  const meta = (attr: string, key: string, content: string) =>
    `<meta ${attr}="${key}" content="${esc(content)}" />`;
  const lines = [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${esc(siteUrl)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', siteUrl),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ];
  if (profile.analyticsCode && !profile.analyticsCode.startsWith('TODO:'))
    lines.push(
      `<script data-goatcounter="https://${esc(profile.analyticsCode)}.goatcounter.com/count" async src="/count.js"></script>`,
    );
  return lines.join('\n    ');
}

export const buildSitemap = (siteUrl: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(siteUrl)}</loc></url></urlset>\n`;

export const buildRobots = (siteUrl: string): string =>
  `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`;
