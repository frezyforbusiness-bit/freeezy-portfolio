# freeezy-portfolio

Il sito di freeezy: la playlist da Spotify e i lavori web, su due lati (`music` e `code`).
`https://freeezy.it/#code` apre direttamente i lavori.

- `site.json`: nome, playlist, lavori e contatti. Per un nuovo lavoro aggiungi una voce (`note` è la riga sotto il nome) e metti lo screenshot (1280×800) in `public/works/`.
- `npm run build`: genera il sito in `dist/`.
- `npm test`: esegue i test.

A ogni push su `main` GitHub Actions pubblica il sito su GitHub Pages. La playlist è il widget di Spotify, quindi si aggiorna da sola.
