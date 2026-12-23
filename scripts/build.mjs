// Genera dist/ da site.json, playlist.json e public/.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ext = 'target="_blank" rel="noopener"';

export function render(site, tracks, css) {
  const covers = tracks.map((t, i) => `
      <li><a href="https://open.spotify.com/track/${esc(t.id)}" ${ext}>
        <img src="${esc(t.cover)}" alt="" width="640" height="640"${i > 3 ? ' loading="lazy"' : ''}>
        <strong>${esc(t.title)}</strong><span>${esc(t.artist)}</span>
      </a></li>`).join('');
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
<meta property="og:url" content="${esc(site.url)}">${tracks[0] ? `
<meta property="og:image" content="${esc(tracks[0].cover)}">` : ''}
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
    <iframe src="https://open.spotify.com/embed/playlist/${esc(site.playlist)}?theme=0" title="Playlist di ${esc(site.name)} su Spotify" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
    <ul class="covers">${covers}
    </ul>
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
  const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
  const html = render(await json('site.json'), await json('playlist.json'), await readFile('style.css', 'utf8'));
  await rm('dist', { recursive: true, force: true });
  await mkdir('dist');
  await cp('public', 'dist', { recursive: true });
  await writeFile('dist/index.html', html);
  console.log('dist/ pronta');
}
