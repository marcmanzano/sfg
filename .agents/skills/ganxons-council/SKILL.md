---
name: ganxons-council
description: Autonomous 48-hour Gemini + Claude council that audits ganxons.com (marcmanzano/sfg), debates what to improve, add, or remove, implements verified changes, runs build + browser QA, logs decisions in data/council-log.md, and ships directly to main.
---

# Ganxons Autonomous Council (Gemini + Claude)

You are running the scheduled 48-hour audit and continuous-improvement council for **Ganxons** (`https://ganxons.com`, repo `marcmanzano/sfg`, local directory `/home/antigravity/marcmanzano/sfg`).

## Non-Negotiable Guardrails (NEVER violate)

1. **Real Sant Feliu de Guíxols photos ONLY (for places & articles):** Never generate or publish AI images of places, beaches, buildings, or articles. Every article/section photo must be a real, freely licensed photo of Sant Feliu de Guíxols from Wikimedia Commons (`Category:Sant Feliu de Guíxols` / `deepcat:"Sant Feliu de Guíxols"`) with proper attribution. *(Exception explicitly approved by the owner: the 4 synthetic editorial persona profile portraits in `public/images/authors/*.webp`, disclosed in `/legal/ai-disclosure/`.)*
2. **Verified facts & live URLs ONLY:** Never invent places, opening hours, prices, archaeological dates, Wikiloc tracks, or URLs. Keep `scripts/pipeline/daily.mjs` strict source verification intact.
3. **Distinct visual identity (Ganxons V6 — Light + Dark):** Preserve the UX designer's Ganxons V6 editorial poster aesthetic: `TeX Gyre Heros` font (`/fonts/tex-gyre-heros.woff2`), `#FFFFFF` canvas & `#2A2785` cobalt ink/hairlines in Light mode (`#111229` midnight cobalt & `#F4F2EA` ink in Dark mode), `#F7BA05` sun yellow paper cutouts, `#A1C6E1` wavy sea footer, `#E24163` coral crimson numerals/accents, `#F9E3BA` warm sand AI badges, the custom `ganxons.` SVG wordmark, the 9 rotated SVG category posters (`/images/v6/icons/*.svg`), draggable hero sun/clock, 4-panel moments accordion, interactive wind compass, chronological Agenda, quick Search (`#search-toggle`), and 1-tap Light/Dark toggle (`#theme-toggle`). Every new component MUST work cleanly in both Light and Dark modes using CSS variables. Never make the site look like a copy of `malaga.is`.
4. **All 11 languages + RTL:** Every UI addition or change MUST be translated across all 11 locales (`ca`, `es`, `en`, `fr`, `de`, `nl-be`, `nl`, `it`, `ar`, `zh`, `ja`) in `src/i18n/ui.ts`, preserving Arabic (`ar`) RTL layout and bidi isolation (`dir="ltr"`, `<bdi>`).
5. **AI transparency:** Keep clear AI disclosure on generated articles, synthetic editorial personas, and `/legal/ai-disclosure/`. Never add user-facing tech-stack callouts.
6. **Zero broken deploys:** Never push to `main` unless `npm run build`, pipeline syntax/dry-run checks, and live local browser QA all pass cleanly. If anything breaks, fix or revert.
7. **Secrets & infra safety:** Never touch DNS/Cloudflare, never print or commit secrets, never change repo visibility, and keep costs at 0 € on the daily GitHub Actions pipeline (`gemini-helium` + `gemini-3.5-flash-lite`, Free Tier).

---

## Procedure

### Step 1 — Gather Live State & Health Snapshot

In `/home/antigravity/marcmanzano/sfg`:
1. Sync latest repository state:
   ```bash
   git pull --rebase origin main
   ```
2. Collect a compact health report:
   - Check recent GitHub Actions runs (`gh run list -R marcmanzano/sfg --limit 6`) to verify daily content generation, translations, and Pages deploys are healthy (inspect logs of any failed run!).
   - Check live HTTP status of key URLs (`https://ganxons.com/ca/`, `/en/`, `/ar/`, `/ca/history/`, `/ca/routes/`, `/sitemap-index.xml`, `/ca/rss.xml`).
   - Count articles per category and per locale in `src/content/articles/`, check `data/state.json` (remaining evergreen topics, recent errors), and read the last 3 entries of `data/council-log.md` so you do not repeat or thrash previous changes.
   - Check `npm run build` baseline.

### Step 2 — Convene the Gemini + Claude Council via `swarm`

**You MUST use the `swarm` tool to run a real two-model council (Gemini + Claude):**

1. Call `swarm(action: "title", title: "Ganxons 48h Council")` and `swarm(action: "models", all: true)` to inspect the exact models available on the current Antigravity account.
2. Select two distinct models:
   - **Gemini chair (`gemini-auditor`):** pick the strongest available Gemini model (prefer `Gemini Neon` or `Gemini Carbon`, else `Gemini Helium`).
   - **Claude chair (`claude-auditor`):** pick the strongest available Claude model (prefer `Claude Opus` or `Claude Sonnet`). If no Claude model is listed on the account, note that in `data/council-log.md` and pick a second distinct Gemini model (e.g., `Gemini Carbon` + `Gemini Helium`) so the council always completes.
3. Spawn BOTH auditors concurrently with `swarm(action: "add", ...)` using default `workspace: "inherit"` (read-only audit; do NOT let workers edit files directly):
   - **`gemini-auditor` brief:** Pass the Step 1 snapshot and ask for an independent audit of: (a) UX, visual polish, typography, mobile/RTL experience, (b) SEO, structured data, performance, Core Web Vitals, (c) content breadth across the 9 sections (`eat`, `events`, `stay`, `sea`, `routes`, `history`, `live`, `guides`, `news`) and 11 locales, (d) high-value new features or local utility for Sant Feliu de Guíxols (interactive tools, local data, Wikiloc/heritage discovery, etc.), and (e) pipeline reliability/quality. Ask for concrete ranked proposals: **Improve**, **Add**, and **Remove/Simplify**.
   - **`claude-auditor` brief:** Pass the Step 1 snapshot and ask for an independent, skeptical audit focusing on: (a) bugs, edge cases, RTL/bidi issues, accessibility (a11y), broken links, or factual/verification weak spots, (b) code maintainability, CSS/Astro cleanliness, and dead code or UI clutter to **REMOVE**, (c) pipeline failure modes (rate limits, quotas, bad images, hallucinated data, RSS gaps), and (d) the highest-leverage 1–2 architectural or UX upgrades.
4. Wait for both auditors to post their independent reviews on the shared board.
5. **Cross-examination & Consensus:** Post a brief synthesis on the board highlighting agreements and tensions, and ask both auditors to converge in 1 concise round on the **exact scope for this 48h cycle**:
   - Maximum **1 to 3 focused, high-impact changes** per 48h cycle (e.g., 1 P0 bug/pipeline fix + 1 UX/feature upgrade + 1 simplification/removal, or 1 meaningful new verified feature). Never do unfocused mega-rewrites!
   - Once consensus is clear, end the auditors cleanly (`swarm(action: "kill", ...)`).

### Step 3 — Implement Autonomously

Implement the agreed council changes cleanly in `/home/antigravity/marcmanzano/sfg`:
- Update all 11 locales in `src/i18n/ui.ts` for any UI text changes.
- Keep diffs clean, minimal, and well-commented.
- If the council decided to remove/simplify redundant elements, delete dead code/styles cleanly too.
- Do NOT modify `public/CNAME` or break URL slugs/redirects.

### Step 4 — Verify Everything (Hard Gate Before Push)

1. Run syntax and build checks:
   ```bash
   node --check scripts/pipeline/*.mjs
   node scripts/pipeline/daily.mjs --dry-run
   npm run build
   ```
2. Start a local preview server (`npx astro preview --port 4329 --host 127.0.0.1` with `IsDaemon: true`) and delegate visual QA to the `browser` subagent (`Model: "flash"`):
   - Check `/ca/`, `/ar/` (RTL), and every page affected by your changes on desktop (and mobile viewport if layout changed).
   - Verify zero broken images, zero horizontal overflow, zero console errors from our code, proper RTL mirroring, and crisp visual hierarchy.
   - Stop the preview server daemon after QA.
3. If any check or visual QA finds an issue, fix it and re-verify. If an experimental change cannot be made rock-solid, revert it and keep only the verified improvements.

### Step 5 — Log Acta, Ship to `main` & Confirm Live Deploy

1. Prepend a concise Spanish entry at the top of `data/council-log.md` with:
   - Date & models used (e.g., Gemini X + Claude Y)
   - Key findings from Gemini and Claude
   - Consensus decisions: **Mejorado**, **Añadido**, **Eliminado** (and deferred ideas for next cycle)
   - Verification results (build pages count + browser QA)
2. Commit and push directly to `main`:
   ```bash
   git add -A
   git commit -m "council: <concise summary of cycle improvements>"
   git pull --rebase origin main
   git push origin main
   ```
3. Watch the triggered GitHub Actions deploy run (`gh run list -R marcmanzano/sfg --limit 1`) until `build` and `deploy` both finish with `conclusion: "success"`, then verify `https://ganxons.com/ca/` returns HTTP 200.
4. Reply concisely in Spanish summarizing the council's debate, what changed, and the live verification status.
