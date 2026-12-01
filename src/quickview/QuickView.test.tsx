import { renderToString } from 'react-dom/server';
import axe from 'axe-core';
import { QuickView } from './QuickView.tsx';
import { profile } from '../data/profile.ts';
import { mergeProjects } from '../data/projects.ts';
import { manualProjects } from '../data/projects.manual.ts';
import snapshot from '../data/projects.snapshot.json';
import { WEB3FORMS_URL } from '../contact/enquiry.ts';
import { SITE_URL } from '../site.ts';

const html = renderToString(<QuickView profile={profile} projects={mergeProjects(snapshot, manualProjects)} />);
const render = () => { document.body.innerHTML = html; };

test('one article per project, in order', () => {
  render();
  const ids = [...document.querySelectorAll('article')].map((a) => a.id);
  expect(ids).toEqual(['project-rise-academy', 'project-gicw', 'project-ifdc', 'project-sixdigit']);
});

test('never mentions One Million', () => {
  expect(html).not.toMatch(/one million/i);
});

test('no GitHub link for gicw; GitHub link for rise-academy', () => {
  render();
  const gh = (id: string) => document.querySelector(`#${id} a[href*="github.com"]`);
  expect(gh('project-gicw')).toBeNull();
  expect(gh('project-rise-academy')).not.toBeNull();
});

test('external links open safely', () => {
  render();
  const links = document.querySelectorAll('a[target=_blank]');
  expect(links.length).toBeGreaterThan(0);
  links.forEach((a) => expect(a.getAttribute('rel')).toContain('noopener'));
});

test('play button is disabled and says coming soon', () => {
  render();
  const b = document.querySelector('button[aria-disabled="true"]')!;
  expect(b.textContent).toContain('Play the mission');
  expect(b.querySelector('.badge')!.textContent).toBe('Coming soon');
  expect(document.body.textContent).toContain('Want to see what I can do? Skim my files below — the playable mission is coming soon.');
});

test('images have alt, width, height; only the hero photo is eager', () => {
  render();
  const imgs = [...document.querySelectorAll('img')];
  expect(imgs.length).toBeGreaterThan(1);
  for (const i of imgs) {
    expect(i.hasAttribute('alt')).toBe(true);
    expect(i.getAttribute('width')).toBeTruthy();
    expect(i.getAttribute('height')).toBeTruthy();
  }
  const eager = imgs.filter((i) => i.getAttribute('loading') === 'eager');
  expect(eager).toHaveLength(1);
  expect(eager[0].closest('header')).not.toBeNull();
  imgs.filter((i) => !eager.includes(i)).forEach((i) => {
    expect(i.getAttribute('loading')).toBe('lazy');
    expect(i.getAttribute('decoding')).toBe('async');
  });
});

test('without an access key the sections show direct contact, no forms', () => {
  render();
  expect(document.querySelectorAll('form')).toHaveLength(0);
  expect(document.querySelectorAll('#hire a[href^="mailto:"], #job a[href^="mailto:"]')).toHaveLength(2);
});

test('form works without JavaScript', () => {
  document.body.innerHTML = renderToString(<QuickView profile={{ ...profile, formAccessKey: 'k' }} projects={mergeProjects(snapshot, manualProjects)} />);
  const forms = document.querySelectorAll('form');
  expect(forms).toHaveLength(2);
  forms.forEach((f) => {
    expect(f.getAttribute('action')).toBe(WEB3FORMS_URL);
    expect(f.getAttribute('method')).toBe('post');
    expect(f.querySelector('input[type=hidden][name=access_key]')).not.toBeNull();
    expect(f.querySelector('input[type=hidden][name=subject]')).not.toBeNull();
    expect(f.querySelector<HTMLInputElement>('input[type=hidden][name=redirect]')!.value).toBe(SITE_URL + '#thanks');
    expect(f.querySelector('input[type=checkbox][name=botcheck]')).not.toBeNull();
  });
  const thanks = document.querySelectorAll('p#thanks[role=status]');
  expect(thanks).toHaveLength(1);
  expect(thanks[0].textContent).toBe("Message sent — I'll reply within 2 working days.");
});

test('no axe violations', async () => {
  render();
  document.documentElement.lang = 'en';
  document.title = 'Jatin';
  const r = await axe.run(document, { rules: { 'color-contrast': { enabled: false } } });
  expect(r.violations).toEqual([]);
});
