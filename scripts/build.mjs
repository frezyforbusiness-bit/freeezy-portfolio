// Genera dist/ da site.json e public/.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ext = 'target="_blank" rel="noopener"';

export function render(site, css) {
  const works = site.works.map((w) => `
      <li><a href="${esc(w.url)}" ${ext}>
        <img src="${esc(w.image)}" alt="" width="1280" height="800" loading="lazy">
        <strong>${esc(w.name)}</strong><span>${esc(w.note)}</span>
      </a></li>`).join('');
  const contacts = site.contacts.map((c) =>
    `<a href="${esc(c.url)}"${c.url.startsWith('http') ? ' ' + ext : ''}>${esc(c.label)}</a>`).join('\n    ');
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)}</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#121013">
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
  <strong>${esc(site.name)}</strong>
  <nav aria-label="Contatti">
    ${contacts}
  </nav>
</header>
<main>
  <section>
    <div class="head">
      <div>
        <h1>my playlist</h1>
        <p>${esc(site.credits)}</p>
      </div>
    </div>
    <iframe src="https://open.spotify.com/embed/playlist/${esc(site.playlist)}?theme=0" title="Playlist di ${esc(site.name)} su Spotify" height="560" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
  </section>
  <section>
    <div class="head">
      <h2>my web developer works</h2>
    </div>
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
