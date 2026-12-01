import type { Profile } from './types.ts';

export const profile: Profile = {
  name: 'Jatin Sharma',
  role: 'Full-stack web developer',
  intro:
    '3+ years building and running live websites for fashion, events, education and marketing brands in Gurugram — including five seasons of Global India Couture Week. I take projects from idea to launch: design, code, hosting and SEO.',
  photo: { src: '/images/profile.webp', alt: 'Black-and-white portrait of Jatin Sharma wearing dark sunglasses', width: 480, height: 480 },
  skills: [
    { group: 'Frontend', items: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Bootstrap 5'] },
    { group: 'Backend & data', items: ['PHP 8', 'MySQL', 'Supabase', 'Laravel (basic)'] },
    { group: 'CMS & e-commerce', items: ['WordPress', 'WooCommerce', 'Elementor', 'Shopify (basic)'] },
    { group: 'SEO & analytics', items: ['Technical & on-page SEO', 'Google Analytics 4', 'Search Console', 'Rank Math / Yoast'] },
    { group: 'APIs', items: ['Google Maps', 'WhatsApp Business', 'Google Drive', 'Zoho SMTP'] },
    { group: 'Hosting & tools', items: ['cPanel', 'DNS & SSL', 'Git & GitHub', 'GitHub Actions', 'Figma'] },
  ],
  email: 'Jatinsharma7941@gmail.com',
  phone: '+91 76783 38863',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/jatin-sharma-485023295' },
    { label: 'GitHub', url: 'https://github.com/jatin3010' },
    { label: 'WhatsApp', url: 'https://wa.me/917678338863' },
  ],
  resumeUrl: '/resume.pdf',
  formAccessKey: '',
  analyticsCode: '',
};
