import type { Profile, Project } from '../data/types.ts';
import { Hero } from './Hero.tsx';
import { ProjectDossier } from './ProjectDossier.tsx';
import { Skills } from './Skills.tsx';
import { ContactForm, SUCCESS_MESSAGE } from './ContactForm.tsx';
import { Footer } from './Footer.tsx';
import './quickview.css';

export function QuickView({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const mail = <p>Or email <a href={`mailto:${profile.email}`}>{profile.email}</a></p>;
  return (
    <>
      <main>
        <Hero profile={profile} />
        <section id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title">Projects</h2>
          {projects.map((p) => <ProjectDossier key={p.slug} project={p} />)}
        </section>
        <Skills skills={profile.skills} />
        <section id="resume" aria-labelledby="resume-title">
          <h2 id="resume-title">Résumé</h2>
          <p><a href={profile.resumeUrl} download>Download my résumé</a></p>
        </section>
        <section id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Contact</h2>
          {/* no-JS confirmation: shown by CSS only under :target */}
          <p id="thanks" role="status">{SUCCESS_MESSAGE}</p>
          <section id="hire" aria-labelledby="hire-title">
            <h3 id="hire-title">Hire me for a project</h3>
            <ContactForm kind="freelance" accessKey={profile.formAccessKey} email={profile.email} phone={profile.phone} />
            {profile.formAccessKey && mail}
          </section>
          <section id="job" aria-labelledby="job-title">
            <h3 id="job-title">Offer me a job</h3>
            <ContactForm kind="job" accessKey={profile.formAccessKey} email={profile.email} phone={profile.phone} />
            {profile.formAccessKey && mail}
          </section>
        </section>
      </main>
      <Footer profile={profile} />
    </>
  );
}
