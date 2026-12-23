import test from 'node:test';
import assert from 'node:assert/strict';
import { bigCover, parseEmbed } from '../scripts/sync.mjs';
import { render } from '../scripts/build.mjs';

const id = 'a'.repeat(22);
const page = (trackList) => `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { state: { data: { entity: { trackList } } } } } })}</script>`;

test('legge i brani e scarta ciò che non è un brano', () => {
  assert.deepEqual(parseEmbed(page([{ uri: `spotify:track:${id}`, title: 'Uno', subtitle: 'A,\u00a0B' }, { uri: 'spotify:episode:x', title: 'Podcast' }])),
    [{ id, title: 'Uno', artist: 'A, B' }]);
});
test('si ferma se la pagina di Spotify cambia', () => {
  assert.throws(() => parseEmbed('<html></html>'), /nessun brano/);
  assert.throws(() => parseEmbed(page([])), /nessun brano/);
});
test('i testi di Spotify non diventano HTML', () => {
  const html = render({ name: 'x', url: 'https://x/', description: 'd', playlist: 'p', works: [], contacts: [] }, [{ id, title: '<script>', artist: '"&', cover: 'https://c/' }], '');
  assert.ok(!html.includes('<script>'));
});
test('usa la copertina da 640px', () => {
  assert.equal(bigCover('https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0224e0'), 'https://i.scdn.co/image/ab67616d0000b27324e0');
  assert.throws(() => bigCover(undefined), /non riconosciuta/);
});
