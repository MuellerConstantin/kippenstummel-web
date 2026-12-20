# Project Overview

**Kippenstummel** is a community-driven platform for collaboratively mapping and
rating cigarette vending machines (CVMs). Users can register CVM locations,
verify and correct positions, and rate machines based on availability and
functionality. A reputation system based on karma and trust scores ensures
data quality through swarm intelligence — rewarding reliable contributors and
surfacing inaccurate or outdated entries.

The platform consists of four components:

- **API** — backend service providing the core business logic, data persistence,
  and REST API consumed by all other components
- **Web** — browser-based map frontend for end users; allows registering, locating,
  and rating CVMs, and manages anonymous user identities and karma
- **KMC** _(Kippenstummel Management Console)_ — internal tooling for moderators
  to review reported machines, manage trust scores, and handle abuse cases
- **CredLib** — utility library containing algorithms for calculating
  an user's credibility.

This repository contains the **Web** component of the Kippenstummel project.

## Functionality

Kippenstummel is a crowd-sourced map of cigarette vending machines (CVMs). The
core use case is simple: users report CVM locations, and the community
collectively verifies and maintains their accuracy over time.

**Coverage**
The platform serves the DACH region only — Germany, Austria and Switzerland.
This is a business decision, not a technical limit. The API rejects coordinates
outside that area, so anything that submits a location has to surface that
rejection to the user rather than treating it as a generic failure. Treat the
covered area as given and do not widen or narrow it on your own; if a change
seems warranted, raise it rather than acting on it.

**Map & Discovery**
The map displays all registered CVMs, clustered at lower zoom levels for
clarity. Each machine is represented by a badge-coded marker reflecting its
current trust level, derived from its score (ranging from -10 to +10):

- **Top Rated** (+5 to +10) — repeatedly confirmed as working and correctly located
- **Neutral** (0 to +4) — not yet well-verified or mixed feedback
- **Bad** (-1 to -7) — frequently reported as missing or defective
- **For Deletion** (-8 to -10) — likely invalid; pending removal

**CVM Lifecycle**
Any registered user can submit a new CVM location. When submitting, the
reporter provides the exact coordinates (typically via GPS). From that point,
the community takes over: users who encounter the machine in the real world can
upvote it (working, correctly placed) or downvote it (missing, broken, wrong
location). If a machine's position is slightly off, any user can propose a
coordinate correction without re-registering it. In severe cases — spam,
abuse, or gross misplacement — machines can be flagged for moderator review.

**Identity & Anonymity**
Active participation requires an account, but Kippenstummel avoids traditional
registration. Instead, users receive an anonymous identity — no email, no phone
number. This identity is personal and persistent, and tied to all interactions
on the platform.

**Karma & Permissions**
Every user accumulates karma based on the quality and reception of their
contributions. Registering machines that other users confirm as accurate
increases karma; contributing low-quality or incorrect data decreases it.
Karma directly influences a user's permissions and ability to act on the
platform, creating a self-regulating trust hierarchy.

**Moderation**
Moderators operate independently of the crowd-rating system and handle
escalated cases — abuse reports, spam, or systematic data manipulation — that
fall outside what swarm intelligence alone can resolve reliably.

## Tech Stack

- **Runtime**: Node.js 24+, TypeScript 5+
- **Framework**: Next.js 15+ (App Router) with React 19+
- **Styling**: Tailwind CSS v4+, `tailwind-variants` for component variants
- **UI Components**: React Aria Components with `tailwindcss-react-aria-components`
- **Map**: MapLibre GL via `react-map-gl`, map tiles from OpenFreeMap
- **State Management**: Redux Toolkit with `redux-persist` for client-side
  persistence; SWR for server-state / data fetching
- **Forms**: Formik + Yup
- **i18n**: `next-intl` (currently `de` and `en`)
- **PWA**: Serwist (service worker, offline fallback, map tile caching)
- **Animation**: Motion
- **Analytics**: Umami (privacy-friendly, self-hosted)
- **Testing**: Vitest (unit), Playwright (e2e), Storybook + Chromatic (UI)

## Project Structure

```
.
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/
│   │   │   ├── bff/                  # BFF proxy routes forwarding to the API
│   │   │   ├── geocoding/            # Geocoding API route
│   │   │   └── runtime-config/       # Runtime config endpoint for CSR
│   │   ├── layout.tsx
│   │   └── [locale]/                 # Localized pages (de/en)
│   │       ├── (content)/            # Server rendered, no rehydration gate
│   │       │   ├── home/             # Landing/home page
│   │       │   ├── cvms/             # CVM region pages
│   │       │   ├── leaderboard/      # Karma leaderboard
│   │       │   └── imprint/, …       # Legal pages
│   │       ├── (app)/                # Interactive, waits for rehydration
│   │       │   ├── map/              # Main map view
│   │       │   └── transfer/         # Identity transfer flow
│   │       ├── dialog/               # Deep-linkable dialog routes
│   │       ├── @modal/               # Parallel route for modal overlays
│   │       └── globals.css           # Tailwind base styles and customizations
│   ├── components/                   # UI components (Atomic Design)
│   │   ├── atoms/                    # Single-purpose base components
│   │   ├── molecules/                # Composed components
│   │   ├── organisms/                # Full sections and feature blocks
│   │   └── templates/                # Page-level layout templates
│   ├── contexts/                     # React context providers
│   ├── hooks/                        # Custom React hooks
│   ├── store/                        # Redux store and slices
│   │   └── slices/                   # ident, session, location, privacy, terms, theme, usability
│   ├── lib/                          # Utilities and shared logic
│   │   ├── server/                   # Server-only (guarded by `server-only`)
│   │   │   ├── api/                  # Kippenstummel API client for server rendering
│   │   │   ├── bff/                  # BFF proxy helper
│   │   │   ├── geocoding/            # Nominatim client and Redis-backed cache
│   │   │   ├── redis.ts
│   │   │   └── seo.ts                # Page metadata, canonical and hreflang
│   │   ├── client/                   # Browser-only (guarded by `client-only`)
│   │   │   ├── api.ts                # Axios instance talking to the BFF
│   │   │   └── encrypt.ts            # Client-side encryption utilities
│   │   └── shared/                   # Environment-agnostic, safe anywhere
│   │       ├── types/                # Shared TypeScript types
│   │       ├── constants.ts
│   │       ├── geo.ts                # Geospatial helpers
│   │       ├── regions.ts
│   │       └── throttled-queue.ts
│   ├── i18n/                         # next-intl routing and config
│   ├── middleware.ts                  # next-intl i18n middleware
│   └── sw.ts                         # Serwist service worker
├── messages/                         # Localization files (de.json, en.json)
├── data/                             # Static data (e.g. region definitions)
├── scripts/                          # Code generation scripts
├── public/                           # Static assets
├── tests/
│   ├── unit/                         # Vitest unit tests
│   └── e2e/                          # Playwright e2e tests
├── .storybook/                       # Storybook configuration
├── next.config.ts
├── tailwind.config.mjs
├── playwright.config.ts
├── vitest.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Design Decisions

- **Atomic Design**: Components are structured following atomic design
  principles — atoms, molecules, organisms, templates. This promotes
  reusability and makes composing complex UIs from simple, well-tested
  building blocks straightforward.
- **BFF Proxy**: The web frontend never talks directly to the Kippenstummel
  API from the browser. All API requests are routed through Next.js API routes
  acting as a Backend-for-Frontend proxy. This keeps the backend URL
  server-side only and allows adding auth headers, caching, or rate limiting
  transparently.
- **Installable PWA**: The app is a fully installable PWA via Serwist. A
  service worker pre-caches the app shell and serves an offline fallback page
  for navigation requests. Map tiles from OpenFreeMap are cached client-side
  (CacheFirst, 30 days), so revisited areas load fast on a weak connection.
  The map itself does not work offline, and that is not planned.
- **Redux for Client State, SWR for Server State**: Persistent client-side
  state (identity, session, user preferences) lives in Redux with
  `redux-persist`. Remote data (CVMs, leaderboard) is fetched and cached via
  SWR. The two concerns are kept strictly separate.
- **Anonymous Identity on the Client**: Identity credentials are stored
  client-side (persisted via Redux). Device-to-device transfer is handled via
  an encrypted token flow; the secret is encrypted in the browser before being
  sent to the server and decrypted only on the receiving device.
- **Route Groups by Rendering Strategy**: Routes are split into `(content)`
  and `(app)`. Screens in `(app)` read persisted state on their first render —
  the map its last viewport, the transfer flow the stored identity — and wait
  behind a `RehydrationBoundary` so they do not render on defaults and jump.
  Everything in `(content)` renders on the server, which is what makes the
  pages indexable. The gate must never move back to the root layout: everything
  below it is invisible to server rendering.
- **Parallel Routes for Modals**: Sheet/modal overlays (e.g. CVM detail,
  registration flow) use Next.js parallel routes (`@modal`) so they are
  deep-linkable, respect browser history, and don't require client-side modal
  state management.
- **Strict Typing**: The project targets strict TypeScript throughout. Shared
  types live in `src/lib/types`, API response shapes are typed at the API
  client layer, and no `any` escapes into component code.
- **Barrel Exports per Module**: Each component group and library module
  exposes a clean public API via `index.ts`. Internal implementation details
  are not directly importable from outside.
- **Storybook for UI Development**: Components are developed and tested in
  isolation via Storybook. This ensures visual consistency and documents
  component APIs independently of the application.
- **i18n from the start**: All user-facing strings are externalized into
  `messages/` via `next-intl`. No hardcoded UI strings exist in component
  code.

## Coding Principles

- **KISS**: Prefer the simplest solution that works. Avoid unnecessary abstractions – extract only after the third repetition (Rule of Three).
- **DRY**: Define logic once, import everywhere. Duplicated code is a maintenance liability.
- **YAGNI**: Don't build features or abstractions on speculation. Implement what's needed now.
- **Single Responsibility**: Each function, component, and module has one clear purpose.
- **Fail Fast**: Validate inputs early, throw meaningful errors immediately. Never swallow exceptions silently.
- **Guard Clauses over Nesting**: Prefer early returns over deeply nested `if/else` blocks.
- **Immutability by Default**: Use `const`, `readonly`, and spread operators. Avoid mutation unless there's a clear performance reason.
- **Explicit over Implicit**: Prefer explicit parameters and return types over hidden assumptions or side effects.
- **No Comment Spam**: Document _why_, not _what_. Docstrings on public APIs are welcome; `// increment counter` before `counter += 1` is not.

## General Instructions

- Never dig into node_modules – if you need to understand a dependency, read its docs or types, not its source. If something seems broken, check imports,
  versions, and your own code first. If you need still additional information just ask me.
- Prefer reading before writing – understand the existing structure before generating new files or refactoring. Don't assume conventions; verify them.
- Don't fix what you didn't break – scope changes strictly to what was asked. No opportunistic refactors, formatting fixes, or "while I'm here" changes. But if
  you find something feel free to tell me.
- One task at a time – complete and verify the current task before moving to the next. Don't batch unrelated changes in one go.
