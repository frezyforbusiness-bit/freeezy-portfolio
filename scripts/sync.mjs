// Legge la playlist pubblica da Spotify e la salva in playlist.json.
// L'elenco arriva dalla pagina embed, che non è un'API ufficiale: se Spotify la cambia
// lo script esce con errore e playlist.json resta com'era.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function parseEmbed(html) {
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const list = json && JSON.parse(json).props?.pageProps?.state?.data?.entity?.trackList;
  const tracks = (list ?? [])
    .map((t) => ({ id: /^spotify:track:([A-Za-z0-9]{22})$/.exec(t.uri)?.[1], title: t.title, artist: (t.subtitle ?? '').replace(/\u00a0/g, ' ') }))
    .filter((t) => t.id && t.title);
  if (!tracks.length) throw new Error('nessun brano trovato nella pagina di Spotify');
  return tracks;
}

// oEmbed dà copertine da 300px: stesso file, versione da 640px.
export function bigCover(url) {
  const hash = /\/image\/ab67616d00001e02([0-9a-f]+)$/.exec(url ?? '')?.[1];
  if (!hash) throw new Error(`copertina non riconosciuta: ${url}`);
  return `https://i.scdn.co/image/ab67616d0000b273${hash}`;
}

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} da ${url}`);
  return res;
}

async function main() {
  const { playlist, tracks: max } = JSON.parse(await readFile('site.json', 'utf8'));
  const tracks = parseEmbed(await (await get(`https://open.spotify.com/embed/playlist/${playlist}`)).text()).slice(0, max);
  for (const t of tracks) {
    const link = encodeURIComponent(`https://open.spotify.com/track/${t.id}`);
    t.cover = bigCover((await (await get(`https://open.spotify.com/oembed?url=${link}`)).json()).thumbnail_url);
    await get(t.cover);
  }
  await writeFile('playlist.json', JSON.stringify(tracks, null, 2) + '\n');
  console.log(tracks.map((t) => `${t.title} - ${t.artist}`).join('\n'));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
