// Genera dist/ da site.json e public/.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ext = 'target="_blank" rel="noopener"';

export function render(site, css) {
  const works = site.works.map((w) => `
      <li><a href="${esc(w.url)}" ${ext}>
        <span class="shot"><img src="${esc(w.image)}" alt="" width="1280" height="800" loading="lazy"></span>
        <strong>${esc(w.name)}</strong><span>${esc(w.note)}</span>
      </a></li>`).join('');
  const contacts = site.contacts.map((c) =>
    `<a href="${esc(c.url)}"${c.url.startsWith('http') ? ' ' + ext : ''}>${esc(c.label)}</a>`).join('\n    ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)}</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#101010">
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
</header>
<main>
  <input type="radio" name="side" id="side-music" checked>
  <input type="radio" name="side" id="side-code">
  <div class="tabs">
    <label for="side-music">music</label>
    <label for="side-code">code</label>
  </div>
  <div class="pages">
  <section class="music">
    <h2>my playlist</h2>
    <iframe src="https://open.spotify.com/embed/playlist/${esc(site.playlist)}?theme=0" title="${esc(site.name)} playlist on Spotify" height="560" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
  </section>
  <section class="code">
    <h2>my web developer works</h2>
    <ul class="works">${works}
    </ul>
  </section>
  </div>
</main>
<script>
// freeezy.it/#code apre direttamente i lavori
const open_ = () => { document.getElementById(location.hash === '#code' ? 'side-code' : 'side-music').checked = true; };
addEventListener('hashchange', open_);
open_();
const remember = (r) => history.replaceState(null, '', r.id === 'side-code' ? '#code' : location.pathname + location.search);
for (const r of document.getElementsByName('side')) r.addEventListener('change', () => remember(r));
// giro pagina, dove il browser lo sa fare; altrove restano le entrate di lato
if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const label of document.querySelectorAll('.tabs label')) label.addEventListener('click', (e) => {
    const r = document.getElementById(label.htmlFor);
    e.preventDefault();
    if (r.checked) return;
    const root = document.documentElement;
    root.classList.add('turns');
    root.dataset.turn = r.id === 'side-code' ? 'next' : 'back';
    document.startViewTransition(() => { r.checked = true; remember(r); });
  });
}
</script>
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
