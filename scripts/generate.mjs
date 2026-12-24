import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('../personal-portfolio');
const pages = ['index','resume','projects','project-details','research','blog','article','privacy','404'];
const site = 'https://mrashidul.github.io/personal-portfolio-react/';
fs.mkdirSync('src', { recursive: true });
fs.mkdirSync('public', { recursive: true });
fs.cpSync(path.join(source, 'assets'), 'public/assets', { recursive: true, force: true });
fs.rmSync('public/assets/js', { recursive: true, force: true });
const content = {};
for (const page of pages) {
  const html = fs.readFileSync(path.join(source, `${page}.html`), 'utf8');
  const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1].replaceAll('&amp;', '&') || 'Md. Rashidul Islam';
  const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || '';
  content[page] = { main, title, description };
  const canonical = `${site}${page === 'index' ? '' : `${page}.html`}`;
  fs.writeFileSync(`${page}.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${title.replaceAll('&', '&amp;')}</title><meta name="author" content="Md Rashidul Islam"><link rel="author" href="https://www.linkedin.com/in/engmdrashidulislam/"><meta name="description" content="${description}"><meta property="og:type" content="profile"><meta property="og:title" content="${title.replaceAll('&', '&amp;')}"><meta property="og:description" content="${description}"><meta property="og:image" content="${site}assets/images/social-card.svg"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}"><link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/css/style.css"><link rel="stylesheet" href="assets/css/responsive.css"><link rel="stylesheet" href="assets/css/print.css" media="print"><script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch(e){}</script><script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfilePage","mainEntity":{"@type":"Person","name":"Md Rashidul Islam","url":"https://www.linkedin.com/in/engmdrashidulislam/","jobTitle":"Chief Technology Officer","address":{"@type":"PostalAddress","addressRegion":"Selangor","addressCountry":"MY"},"sameAs":["https://www.linkedin.com/in/engmdrashidulislam/"]}}</script></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>`);
}
fs.writeFileSync('src/pages.json', JSON.stringify(content));
fs.copyFileSync(path.join(source, 'robots.txt'), 'public/robots.txt');
fs.copyFileSync(path.join(source, 'sitemap.xml'), 'public/sitemap.xml');
fs.copyFileSync(path.join(source, 'assets/documents/resume.pdf'), 'public/assets/documents/resume.pdf');
