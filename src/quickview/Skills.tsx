import type { Profile } from '../data/types.ts';

export function Skills({ skills }: { skills: Profile['skills'] }) {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">Skills</h2>
      {skills.map((g) => (
        <div key={g.group}>
          <h3>{g.group}</h3>
          <ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
