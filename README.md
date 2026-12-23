# freeezy-portfolio

Il sito di freeezy: la playlist da Spotify e i lavori web.

- `site.json`: nome, playlist, lavori e contatti. Per un nuovo lavoro aggiungi una voce (`note` è la riga sotto il nome) e metti lo screenshot (1280×800) in `public/works/`.
- `npm run sync`: rilegge la playlist da Spotify e aggiorna `playlist.json`.
- `npm run build`: genera il sito in `dist/`.
- `npm test`: esegue i test.

A ogni push su `main`, e una volta al giorno, GitHub Actions rilegge la playlist e pubblica il sito su GitHub Pages.
