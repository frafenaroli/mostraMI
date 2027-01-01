---
name: update-mostre
description: >-
  Refresh public/mostre.json with current and upcoming Milan exhibitions,
  museums, galleries and cultural sites, then publish it live. Use whenever the
  user asks to update or refresh the exhibitions data — e.g. "/update-mostre",
  "update mostre.json", "refresh the exhibitions", "add any news".
---

# Update mostre.json

Refresh the Milan exhibitions dataset that powers MostraMI (`public/mostre.json`),
then publish it so GitHub Pages redeploys the site. No paid API is involved — the
research is done with the built-in web tools in this session.

## Procedure

1. **Establish today's date** (use the real current date).
2. **Sweep every venue** (mandatory, before any web search). From this skill's
   folder run:

   ```sh
   PW=$(npm root -g)/playwright node scripts/sweep.cjs > /tmp/sweep.txt
   ```

   It opens with Chromium every page listed in `venues.json` (each venue's
   "mostre in corso / in programma" page, plus the full arte.it calendar for
   Milan and mentelocale) and prints their text, one `##### sede | url` block
   each. Go through **every block** and compare it with `public/mostre.json`:
   any current or announced show with dates that is missing gets added, any
   date that differs from the venue's own page gets corrected. The arte.it
   blocks list all Milan shows ("Dal … al … / MILANO | SEDE / TITOLO"): use them
   to catch venues that are not in `venues.json` yet.
   - Blocks with `ERR`, `upstream request failed`, a security check or a cookie
     wall only: check that venue with a web search instead, and say so in the
     final summary.
   - When you add a show at a venue that is not in `venues.json`, add the venue
     there too (`{"sede": …, "urls": [page with its exhibitions]}`). If a venue's
     page moves or its domain dies, fix or remove it in `venues.json` (and fix
     `sitoWeb` in the data).
   Then use web searches only for what the sweep could not cover.
3. **Edit `public/mostre.json`**:
   - Add newly opened / newly announced exhibitions and any missing venues.
   - **Remove exhibitions whose `dataFine` is already in the past** (permanent
     entries — see below — are never pruned).
   - Fix any dates/venues that have changed.
   - Follow the Schema and Rules exactly.
4. **Update `generatedAt`** to the current UTC timestamp
   (`new Date().toISOString()`).
5. **Locate new venues** for the map:

   ```sh
   NODE_USE_ENV_PROXY=1 npm run geocode
   ```

   It looks up on OpenStreetMap only the venues that `public/sedi.json` lacks (or
   whose `indirizzo` changed). Check that each `→` result is the right place. For
   a `⚠ approximate` or `✗` line, find the coordinates and write them in
   `public/sedi.json` by hand: they are kept as long as `indirizzo` matches the
   data. If Nominatim stops answering, wait a minute and re-run: it resumes. If it
   still fails, publish anyway (those venues are just missing from the map) and
   say so in the summary.
6. **Check opening hours** in `public/orari.json`, used by the "Aperti ora"
   filter. `npm run validate` lists the venues without hours and those never
   checked (`verificato: null`) or checked over 180 days ago. For each, read the
   official visit page and write, under the exact `sede`:
   - `settimana`: seven strings, Monday to Sunday, e.g. `"10:00-13:00, 14:30-18:30"`, `""` when closed
   - `chiusure`: yearly closing days as `MM-DD`; `chiusureTemporanee`: one-off
     periods as `YYYY-MM-DD/YYYY-MM-DD` (drop the past ones)
   - `finoAl`: last day of seasonal hours, only if they change with the season
   - `fonte`: page used; `verificato`: today if it is the official site, else `null`

   Never guess: a venue without reliable hours, open by appointment, or whose
   shows each keep different hours (Fabbrica del Vapore) stays out of the file
   and the app shows "Orari da verificare". Give priority to venues added now.
7. **Add featured images** (`public/immagini.json`, shown in the open scheda and,
   as a thumbnail, in cards and lists). `npm run validate` lists the temporary shows without one. Order of
   preference: (1) the cover on the museum's own site (`og:image` first, then the
   page's images); (2) the press-kit picture as published by the press (arte.it,
   mentelocale.it, finestresullarte.info), never an agency or staff photographer's
   own photo; (3) the venue photo; (4) the stock photo of the `tema`. **Open the
   picture and look at it**, then:

   ```sh
   NODE_USE_ENV_PROXY=1 npm run immagine -- <id> <image url or file> --pagina <source page>
   ```

   The script saves a reduced copy, a thumbnail and the photo's main colour. Rules:
   - **Never use AI-generated images.** Reject files named after an AI tool (e.g.
     "ChatGPT Image"), pictures that look generated and any you are unsure about.
   - Reject logos, text-only banners and pictures of another show. arte.it gives
     Hayez's "Il bacio" when it has no image: that is its default, not the show's.
   - If nothing fits, add nothing: the scheda falls back to the photo of its venue
     (`sedi`), then to the stock photo of its `tema`. For a venue without a photo
     look on Wikimedia Commons and pass `"sede:<exact sede>"` as the id. For an artist dead
     for over 70 years, a free photo of a work from Wikimedia Commons is a good alternative (pass `--autore` and `--licenza`).
   - When you prune a show, delete its entry and its files in `public/immagini/` and `public/immagini/mini/`.
8. **Validate**: run `npm run validate`. It must print `✓ ... is valid`. Fix any
   `✗` errors before continuing. (Warnings about ended shows mean you missed a
   prune — go back and remove them.)
9. **Publish** — commit `public/mostre.json`, `public/sedi.json`, `public/orari.json`,
   `public/immagini.json` and `public/immagini/` and push them to `main`; the Deploy
   workflow then rebuilds the site (and re-runs validation as a safety gate):

   ```sh
   git add public/mostre.json public/sedi.json public/orari.json public/immagini.json public/immagini
   git commit -m "Refresh mostre.json (<date>): <one-line summary>"
   git push origin HEAD:main
   ```

   This needs the Claude GitHub App to have **write** access to the repo; if the
   push is rejected with `403`, connect/authorize it once from claude.ai and
   retry. The helper `scripts/publish-mostre.mjs` does the same over the GitHub
   API, but it shells out to `gh auth token` and the `gh` CLI is **not** installed
   in the Claude-on-the-web environment (it fails with `gh: not found`) — prefer
   `git push` here and keep the script only for a local checkout where `gh` is
   authenticated.
10. **Confirm the deploy** finished: watch the latest `deploy.yml` run on `main`
   until it reports `success` (via the GitHub MCP `actions_list` / `actions_get`
   tools, or by polling `/actions/runs?branch=main` with `$GITHUB_TOKEN`). Then
   give the user a short summary: what was added, what was pruned, and the new
   total.

## Schema

`public/mostre.json` = `{ "exhibits": [ … ], "generatedAt": "<ISO string>" }`.

Every exhibit object must have all of these fields:

| field | notes |
|---|---|
| `id` | unique kebab-case slug |
| `name` | exhibition title, or the venue name for a permanent entry |
| `luogo` | one of: `mostra`, `museo`, `mostra-permanente`, `galleria`, `installazione`, `monumento`, `altro` |
| `sede` | venue name; for a temporary show this is the venue (differs from `name`), for a permanent venue set it equal to `name` |
| `tema` | one of: `arte`, `scienza`, `fotografia`, `design`, `storia`, `architettura`, `altro` |
| `abbonamentoLombardia` | boolean — true if covered by Abbonamento Musei Lombardia |
| `beneFai` | boolean — true if a FAI property |
| `descrizioneBreve` | 1 short Italian sentence |
| `descrizioneLunga` | 2–3 Italian sentences |
| `dataInizio` | `YYYY-MM-DD` |
| `dataFine` | `YYYY-MM-DD`; use `2099-12-31` for permanent entries |
| `indirizzo` | street, CAP, "Milano" |
| `sitoWeb` | official site |
| `fonteUrl` | source used |

A "permanent" entry is any with `luogo` in {`museo`, `mostra-permanente`, `monumento`}
**or** a `dataFine` of `2099-12-31`. The app shows those as "Permanente" and never
treats them as expired.

## Rules

- **Milan city only** — no hinterland, no other Lombardy cities.
- Keep a healthy mix: current shows, a few **upcoming** (`in-arrivo`) ones, and
  permanent venues. Aim for **at least ~70 entries**.
- **Branch across themes** — arte, fotografia, design, architettura, scienza,
  storia — and across venue types (mostra, museo, galleria, monumento, …).
- For temporary shows, `sede` should name the venue so the map link and the
  popup subtitle resolve to the real place.
- Prefer official venue sites and reputable aggregators as `fonteUrl`.

## Sources

- `venues.json` + `scripts/sweep.cjs` (step 2): official venue pages and the
  arte.it Milan calendar. This is the primary source.
- Other aggregators for web searches: milanoguida.com/mostre-milano,
  milanopocket.it, artsupp.com/it/milano, museocity.it, casemuseo.it.
  musa.guide blocks automated browsers.
- Comune di Milano sites on `*.mi.it` (Palazzo Morando, Museo del Risorgimento)
  and some others (Braidense, WOW, Varesina 204, Fondazione Prada, Museo
  Diocesano, kaufmann repetto) can fail in the sweep: check them by search.

## Notes

- **Publishing**: push straight to `main` with `git push origin HEAD:main` — it
  works once the Claude GitHub App has write access to the repo. Don't rely on
  `scripts/publish-mostre.mjs` in the Claude-on-the-web environment: it needs the
  `gh` CLI, which isn't installed there, so it fails with `gh: not found`. Use the
  script only in a local checkout where `gh` is logged in.
- The web search tool is US-based and can occasionally return "unavailable" —
  just retry, or fetch an official page directly.
- Web tools often get `403` from aggregator sites via `WebFetch`; when that
  happens, lean on `WebSearch` snippets and official venue pages to confirm exact
  dates and venues.
