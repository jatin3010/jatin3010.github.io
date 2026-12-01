import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Non-literal path: the bundle only exists after the SSR build, so tsc must not resolve it.
const ssr = await import(pathToFileURL('dist-ssr/entry-server.js').href);
const template = readFileSync('dist/index.html', 'utf8');
if (!template.includes('<!--app-->') || !template.includes('<!--head-->')) {
  console.error('dist/index.html is missing the <!--app--> or <!--head--> marker');
  process.exit(1);
}
// Function replacers: the HTML may contain "$" sequences that a string replacement would interpret.
writeFileSync(
  'dist/index.html',
  template.replace('<!--head-->', () => ssr.head()).replace('<!--app-->', () => ssr.render()),
);
writeFileSync('dist/sitemap.xml', ssr.sitemap());
writeFileSync('dist/robots.txt', ssr.robots());
console.log('Prerendered dist/index.html');
