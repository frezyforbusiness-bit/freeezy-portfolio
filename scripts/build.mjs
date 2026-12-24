// Genera dist/ da site.json e public/.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const line = '<svg viewBox="0 0 1200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9C180 3 330 10 520 6S900 4 1198 8" vector-effect="non-scaling-stroke"/></svg>';
const ext = 'target="_blank" rel="noopener"';

export function render(site, css) {
  const works = site.works.map((w) => `
      <li><a href="${esc(w.url)}" ${ext}>
        <span class="shot"><img src="${esc(w.image)}" alt="" width="1280" height="800" loading="lazy"></span>
        <strong>${esc(w.name)}</strong><span>${esc(w.note)}</span>
      </a></li>`).join('');
  const contacts = site.contacts.map((c) =>
    `<a href="${esc(c.url)}"${c.url.startsWith('http') ? ' ' + ext : ''}>${esc(c.label)}</a>`).join('\n    ');
  const credits = site.credits.split('/').map((c) => `<span>${esc(c.trim())}</span>`).join(' ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)}</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#000000">
<meta property="og:title" content="${esc(site.name)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:url" content="${esc(site.url)}">
<link rel="canonical" href="${esc(site.url)}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="preload" href="font.woff2" as="font" type="font/woff2" crossorigin>
<style>
${css}</style>
</head>
<body>
<header>
  <nav aria-label="Contact">
    ${contacts}
  </nav>
  <h1>${esc(site.name)}</h1>
  <p class="credits">${credits}</p>
</header>
<main>
  <section>
    <h2>my playlist${line}</h2>
    <iframe src="https://open.spotify.com/embed/playlist/${esc(site.playlist)}?theme=0" title="${esc(site.name)} playlist on Spotify" height="560" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
  </section>
  <section>
    <h2>my web developer works${line}</h2>
    <ul class="works">${works}
    </ul>
  </section>
</main>
</body>
</html>
`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const html = render(JSON.parse(await readFile('site.json', 'utf8')), await readFile('style.css', 'utf8'));
  await rm('dist', { recursive: true, force: true });
  await mkdir('dist');
  await cp('public', 'dist', { recursive: true });
  await writeFile('dist/index.html', html);
  console.log('dist/ pronta');
}
