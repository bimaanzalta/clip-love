# clip-love — AI Video Hook Studio

Turn long-form video transcripts into scroll-stopping short clips. A rule-based + LLM hook detection backend paired with a retrofuturism Next.js studio UI.

---

## Quick start

This repo contains two independent apps:

```
clip-love/
├── src/          ← Node.js / Express backend (hook detection API)
├── frontend/     ← Next.js 14 frontend (studio UI)
├── tests/
└── .env.example
```

### 1 — Backend (API server)

```bash
# From repo root
npm install
cp .env.example .env      # fill in OPENROUTER_API_KEY (see below)
npm run dev               # http://localhost:3000
```

Available scripts:

| Script | Description |
|---|---|
| `npm run dev` | ts-node-dev with live reload |
| `npm run build` | compile to `dist/` |
| `npm start` | run compiled build |
| `npm run typecheck` | tsc --noEmit |
| `npm test` | Vitest (25 unit tests) |
| `npm run test:watch` | watch mode |

#### Environment variables

Copy `.env.example` to `.env` and at minimum set:

```bash
OPENROUTER_API_KEY=sk-or-v1-...   # https://openrouter.ai → Keys
```

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP listen port |
| `OPENROUTER_API_KEY` | — | **Required.** LLM reranker |
| `OPENROUTER_MODEL` | `x-ai/grok-4-fast` | Any OpenRouter model ID |
| `OPENROUTER_TIMEOUT_MS` | `20000` | Reranker HTTP timeout |
| `HOOK_MAX_CANDIDATES` | `12` | Max candidates sent to LLM |
| `HOOK_FINAL_TOP_K` | `5` | Hooks returned per request |

> **No API key?** The API still works — if the LLM call fails the backend falls back to deterministic rule-based ranking and records `stats.rerankerFallbackReason`.

---

### 2 — Frontend (Studio UI)

```bash
cd frontend
npm install
npm run dev               # http://localhost:3001  (auto port if 3000 is taken)
```

| Script | Description |
|---|---|
| `npm run dev` | Next.js dev server with HMR |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run typecheck` | tsc --noEmit |

The frontend runs entirely on **mock data** — no backend connection required. Open [http://localhost:3001](http://localhost:3001) and you will see three pages:

| Route | Page |
|---|---|
| `/` | Dashboard — stats, recent projects, top hooks |
| `/editor` | Studio editor — video player, timeline, hook candidates |
| `/clips` | Clip vault — sortable, filterable clip grid |

---

## API

### `POST /api/hooks/detect`

```json
{
  "transcriptSegments": [
    { "id": "s1", "start": 0, "end": 8, "text": "...", "speaker": "Host" }
  ],
  "contentType": "podcast",
  "maxResults": 5
}
```

Sample cURL:

```bash
curl -X POST http://localhost:3000/api/hooks/detect \
  -H 'Content-Type: application/json' \
  -d '{
    "contentType": "podcast",
    "transcriptSegments": [
      { "id": "p1", "start": 0,  "end": 6,  "speaker": "Host",  "text": "Welcome back to the show." },
      { "id": "p2", "start": 6,  "end": 22, "speaker": "Guest", "text": "Here is the truth nobody tells you about raising your first million dollars: it nearly destroyed me." },
      { "id": "p3", "start": 22, "end": 40, "speaker": "Guest", "text": "The trick is showing urgency without desperation. When I figured that out, we closed our round in 11 days." }
    ]
  }'
```

Sample response:

```json
{
  "data": {
    "hooks": [
      {
        "id": "hook_5d8d5f9a-...",
        "start": 6.0,
        "end": 40.0,
        "score": 8.3,
        "hookText": "Here is the truth nobody tells you about raising your first million dollars...",
        "title": "The truth about raising your first $1M",
        "reason": "Strong curiosity gap and personal story.",
        "sourceSegmentIds": ["p2", "p3"],
        "signals": {
          "curiosity": 0.82, "emotion": 0.55, "controversy": 0.35,
          "clarity": 0.9,    "standalone": 0.88, "storytelling": 0.6
        }
      }
    ],
    "stats": { "segmentCount": 3, "candidateCount": 1, "rerankerUsed": true }
  }
}
```

`GET /health` — returns `{ "status": "ok" }`.

---

## Project structure

### Backend

```
src/
├── index.ts
├── server.ts
├── composition-root.ts                 # manual DI wiring
├── config/env.ts                       # Zod-validated env
├── app/                                # HTTP transport (thin)
│   ├── controllers/hooks.controller.ts
│   ├── routes/hooks.routes.ts
│   ├── middleware/{validate-body,error-handler}.ts
│   └── schemas/detect-hooks.schema.ts
├── modules/hook-detection/
│   ├── index.ts                        # PUBLIC MODULE API — only import surface
│   ├── domain/
│   │   ├── types.ts
│   │   ├── windowing.ts
│   │   ├── merging.ts
│   │   ├── candidate-pipeline.ts
│   │   └── scoring/
│   │       ├── config.ts               # tuning surface
│   │       ├── dictionaries.ts         # phrases + regex
│   │       ├── signals.ts              # data-driven evaluators
│   │       ├── penalties.ts
│   │       └── scorer.ts               # pure scoreText()
│   ├── application/
│   │   ├── ports.ts                    # HookReranker, Logger
│   │   ├── types.ts
│   │   └── detect-hooks.ts             # createDetectHooks()
│   └── infrastructure/
│       ├── llm/
│       │   ├── openrouter-reranker.ts
│       │   ├── prompt.ts
│       │   ├── rerank-schema.ts
│       │   └── json-extract.ts
│       └── console-logger.ts
└── shared/
    ├── errors.ts
    ├── math.ts
    ├── text.ts
    └── id.ts
tests/
├── fixtures/{podcast,interview,boring,emotional}.ts
├── fakes/{fake-reranker,silent-logger}.ts
└── unit/{windowing,scoring,merging,detect-hooks,json-extract}.test.ts
```

### Frontend

```
frontend/
├── app/
│   ├── layout.tsx          # root layout + fonts
│   ├── globals.css         # retrofuturism utilities
│   ├── page.tsx            # Dashboard
│   ├── editor/page.tsx     # Studio editor
│   └── clips/page.tsx      # Clip vault
├── components/
│   ├── ui/                 # GradientText, NeonButton, GlassCard, GlowContainer, Badge
│   ├── shell/              # AppShell, Sidebar, PageHeader
│   ├── feature/            # VideoPlayer, TimelineBar, HookSuggestionItem
│   │                       # UrlInput, ClipCard, ProjectCard
│   └── icons/              # custom SVG icon set
├── lib/
│   ├── cn.ts
│   ├── format.ts           # formatTimestamp, formatRange, formatScore, formatRelativeDate
│   └── mock-data.ts        # mockProjects, mockHooks, mockClips
└── types/index.ts
```

---

## Scoring

Each transcript window is evaluated by a **pure** deterministic scorer. Six normalized sub-signals (0..1) combine into a 0..10 score, minus penalties.

| Signal | Boosted by |
|---|---|
| curiosity | "here's why", "nobody tells you", questions, strong claims |
| emotion | feeling words, intensifiers, emphatic punctuation |
| controversy | "unpopular opinion", "most experts are wrong", contrarian framing |
| clarity | sentence length + words-per-second pacing |
| standalone | no pronoun-led openings, introduces its own subject |
| storytelling | first-person narrative, "when I was", time anchors |

| Penalty | Triggered by |
|---|---|
| vagueContext | "so, anyway", back-references to missing context |
| pronounLead | opens with he/she/they/this without a referent |
| weakWording | "kinda, sorta, maybe, um, uh, like" |
| lowDensity | words-per-second below threshold |

Tuning: [src/modules/hook-detection/domain/scoring/config.ts](src/modules/hook-detection/domain/scoring/config.ts) + [dictionaries.ts](src/modules/hook-detection/domain/scoring/dictionaries.ts).

---

## Reranking

The OpenRouter implementation calls the LLM at `temperature: 0.2` with `response_format: json_object`, extracts JSON via 3-strategy fallback (raw → fenced block → brace-slice), validates with Zod, and filters invented ids. On any failure the use case falls back to rule-based ranking — callers always get a valid response.

**Swap provider:** implement `HookReranker` in `infrastructure/llm/<provider>-reranker.ts` and register in `composition-root.ts`.

---

## Testing

```bash
# from repo root
npm test
```

25 unit tests covering: windowing, scoring (strong/weak/empty/determinism/range), merging, end-to-end `detectHooks` across 4 fixtures, reranker fallback, id-whitelist safety, json-extract resilience.
