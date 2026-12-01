import type { Project } from '../data/types.ts';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function ProjectDossier({ project: p }: { project: Project }) {
  const h = `project-${p.slug}-title`;
  return (
    <article id={`project-${p.slug}`} aria-labelledby={h}>
      <h3 id={h}>{p.title}</h3>
      <p className="client">{p.client}</p>
      <h4>The mission</h4>
      <p>{p.need}</p>
      <h4>The tools</h4>
      <ul>{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
      <h4>The result</h4>
      <p>{p.result}</p>
      <div className="filmstrip">
        {p.screenshots.map((s) => (
          <img key={s.src} src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" />
        ))}
      </div>
      <p className="links">
        <a href={p.liveUrl} {...ext}>Visit live site</a>
        {p.githubUrl && <> <a href={p.githubUrl} {...ext}>View on GitHub</a></>}
      </p>
    </article>
  );
}
