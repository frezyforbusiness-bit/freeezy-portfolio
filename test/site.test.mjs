import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { render } from '../scripts/build.mjs';

const site = JSON.parse(await readFile('site.json', 'utf8'));

test('la pagina contiene widget, lavori e contatti', () => {
  const html = render(site, '');
  assert.ok(html.includes(`https://open.spotify.com/embed/playlist/${site.playlist}?theme=0`));
  for (const x of [...site.works, ...site.contacts]) assert.ok(html.includes(`href="${x.url}"`));
  assert.ok(!html.includes('undefined'));
  for (const side of ['music', 'code']) assert.ok(html.includes(`id="side-${side}"`) && html.includes(`for="side-${side}"`));
});
test('i testi non diventano HTML', () => {
  assert.ok(!render({ ...site, name: '<evil>' }, '').includes('<evil>'));
});
