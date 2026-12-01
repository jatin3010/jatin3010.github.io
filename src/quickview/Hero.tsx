import type { Profile } from '../data/types.ts';

export function Hero({ profile }: { profile: Profile }) {
  const { photo } = profile;
  return (
    <header className="hero">
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="eager" />
      <h1>{profile.name}</h1>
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
