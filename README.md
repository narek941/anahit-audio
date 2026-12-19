# Anahit Audio · NFC Story Box

Armenian audio stories for children, played by placing an NFC figure on a story box (Toniebox-style).

- `app/` — parent app (Expo + Clerk): catalog, family, **Box** tab (pair a box, link figures, parental controls, sync status).
- `server/` — API (Express + Drizzle + Postgres): catalog, family, boxes, figures, and the box firmware API.
- `docs/` — product plan (EN/RU), wireframes, `box-api.md` (contract for the box firmware).
- `story_pipeline.py`, `anahit/`, `sasuntsi_davit/`, `story_template/` — ElevenLabs audio production pipeline (needs `ELEVENLABS_API_KEY` in `.env`).

Audio files (`*.mp3`) are not in git; the server serves them from the story folders.

## Run

```
cd server && cp .env.example .env && npm ci && npm run db:migrate && npm run dev
cd app && cp .env.example .env.local && npm ci && npm run web
# Without hardware: cd server && npm run box:sim -- pair <code from the app>
```

Tests: `cd server && DATABASE_URL=postgres://... npm test`.
