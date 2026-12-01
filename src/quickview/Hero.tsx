import type { Profile } from '../data/types.ts';

export function Hero({ profile }: { profile: Profile }) {
  const { photo } = profile;
  const [first, ...rest] = profile.name.split(' ');
  const last = rest.join(' ');
  return (
    <header className="hero">
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="eager" />
      <h1><span className="first">{first}</span>{last && <> <span className="last">{last}</span></>}</h1>
      <p className="role">{profile.role}</p>
      <p>{profile.intro}</p>
      <p>Want to see what I can do? Skim my files below — the playable mission is coming soon.</p>
      <button type="button" aria-disabled="true" className="play">
        Play the mission <span className="badge">Coming soon</span>
      </button>
      <p className="cta">
        <a href="#hire">Hire me for a project</a> <a href="#job">Offer me a job</a>
      </p>
    </header>
  );
}
