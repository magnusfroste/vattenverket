# Vattenverket

Statisk app: `public/` (index.html, styles.css, app.js, data.js, ljud/). `python3 -m http.server` i `public/` är en exakt lokal kopia av containern.

- `python3 mp3.py` – röstfiler (omni) till `public/ljud/`, kräver `SHIPHOLM_API_KEY`.
- `node verify.cjs` – 172 kontroller mot handskrivet facit.
- `python3 gor_ikon.py` – ikoner.

Publicerad: https://vattenverket.shipholm.dev
