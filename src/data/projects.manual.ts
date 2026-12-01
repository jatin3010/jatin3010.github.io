import type { ManualProject, Screenshot } from './types.ts';

const shots = (slug: string, desktopAlt: string, mobileAlt: string): Screenshot[] => [
  { src: `/images/projects/${slug}/desktop.webp`, alt: desktopAlt, width: 1440, height: 900 },
  { src: `/images/projects/${slug}/mobile.webp`, alt: mobileAlt, width: 390, height: 844 },
];

export const manualProjects: ManualProject[] = [
  {
    slug: 'rise-academy', repo: 'rise-academy', title: 'Rise Academy', client: 'Rise Academy, Gurugram',
    need: 'Rise Academy is an English speaking and IELTS coaching institute in Sector 110, Gurugram. It needed a website that brings in new students, and a way to run the institute without paper registers and scattered spreadsheets.',
    result: 'A public landing site with courses, reviews and call-back requests, plus a private admin CRM for students, courses, fees, WhatsApp messages, Excel import and yearly Excel reports. The fee, import and report rules have automated tests, and every push is tested and deployed automatically.',
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'GitHub Actions'],
    liveUrl: 'https://jatin3010.github.io/rise-academy/', showGithub: true, mission: 'neon', order: 1,
    screenshots: shots('rise-academy', 'Rise Academy homepage with a forest hero, navigation, a call-back form and student review cards', 'Rise Academy homepage on a phone, showing the hero and call-back form'),
  },
  {
    slug: 'gicw', repo: 'gicw-website', title: 'Global India Couture Week', client: 'GICW',
    need: 'Global India Couture Week is a fashion event that needs to present its designers, show directors and sponsors, and let new designers register. The site had to look like a runway show and work well on phones.',
    result: 'An event website with pages for designers, seasons, media and partners, registration and contact, built around full-screen runway imagery. Visitors can browse the event and sign up without leaving the site.',
    tools: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://www.gicw.in/', showGithub: false, mission: 'runway', order: 2,
    screenshots: shots('gicw', 'GICW homepage with runway models on stage, navigation and a Designer Registrations Now Open banner', 'GICW homepage on a phone, showing the runway hero image'),
  },
  {
    slug: 'ifdc', repo: 'ifdcglobal', title: 'IFDC Global', client: 'International Fashion Design Council',
    need: 'The International Fashion Design Council needed one home for its designers, auditions, photo gallery and news. It also needed to link to each edition of Global India Couture Week.',
    result: 'A multi-page site with a bold typographic home page, designer profiles, audition details, a gallery, a newsfeed and a page for each Couture Week edition. It is plain static pages, so it loads fast and is simple to host.',
    tools: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://ifdcglobal.com/', showGithub: true, mission: 'runway', order: 3,
    screenshots: shots('ifdc', 'IFDC Global homepage with the International Fashion Design Council name in large outlined type', 'IFDC Global homepage on a phone, showing the council name and a scroll-down prompt'),
  },
  {
    slug: 'sixdigit', repo: '6digit', title: '6Digit Media', client: '6Digit Media',
    need: '6Digit Media is a digital marketing agency in Gurugram offering SEO, paid ads, social media and web design. It needed a site that explains these services and turns visitors into enquiries.',
    result: 'A site with service and project pages, a contact form that sends email through a PHP mailer, and privacy and terms pages. It also has a sitemap and an llms.txt file so search engines and AI tools can understand it.',
    tools: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    liveUrl: 'https://jatin3010.github.io/6digit/', showGithub: true, mission: 'tower', order: 4,
    screenshots: shots('sixdigit', 'Home page of 6Digit Media with the headline Driving six-digit growth for your brand on a deep red background', 'Home page of 6Digit Media on a phone, showing the headline and a Get in touch button'),
  },
];
