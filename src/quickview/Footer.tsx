import type { Profile } from '../data/types.ts';

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer>
      <ul>
        {profile.links.map((l) => (
          <li key={l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
        ))}
      </ul>
      <p>© {profile.name}</p>
    </footer>
  );
}
