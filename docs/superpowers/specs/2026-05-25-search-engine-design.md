# DeepFocus Search Engine Finalization (Articles + Courses)

## Goal

Improve DeepFocus search for Articles and Courses so users get clean, professional, “edtech-style” results similar in relevance to Google, while ensuring every click opens the original content page directly (no intermediate search engine pages).

## Non-Goals

- Do not change the existing video search/player behavior.
- Do not change the navbar or other tools outside the search experience.
- Do not build paid/enterprise scraping infrastructure or heavy crawling.
- Do not require user accounts/authentication for personalization.

## Success Criteria (Acceptance)

- For most educational queries, return:
  - Articles: 20–30 results (minimum 20 when providers are available)
  - Courses: 20–30 results (minimum 20 when providers are available)
- Each result opens the original source page directly.
- No “search page” links returned as results (e.g., `site.com/search?q=...`).
- UI is neat, clean, professional with a white + blue-800 theme.
- Users can mark an Article or Course as:
  - Interested (saved/highlighted)
  - Uninterested (hidden and never shown again on that device/browser)

## User Stories

- As a learner, I search “binary search tree” and see 20–30 relevant articles and 20–30 relevant courses.
- As a learner, when I click a result, I land on the exact content page (original website).
- As a learner, I can hide irrelevant results permanently via Uninterested.
- As a learner, I can mark useful results via Interested to find them later.

## High-Level Architecture

### Backend

Keep a single backend entrypoint for search (`GET /api/search`) and improve the Articles/Courses pipeline:

1. Provider 1: Google Custom Search JSON API (CSE) if configured
2. Provider 2: DuckDuckGo HTML results fallback (no key) if CSE missing or not enough results
3. Provider 3: Lightweight site APIs/RSS where available (optional) to help fill to 20–30

Pipeline guarantees:

- Always produce direct content URLs (no search pages).
- Deduplicate aggressively across providers.
- Apply allowlist + path heuristics per content type.
- Validate links (follow redirects and drop links that end on non-content pages).

### Frontend

Search page UI refresh only:

- Strong primary search bar, compact filters/tabs, clean result sections.
- Each Article/Course card includes:
  - Title, source domain, short snippet (when available)
  - Open button (direct link)
  - Interested button
  - Uninterested button

Persistence (no accounts):

- Store Interested and Uninterested lists in `localStorage`.
- Uninterested list is a URL-based blacklist; all future searches filter results client-side.
- Interested list can be shown in a small “Saved” panel or as a filter toggle on the Search page.

## Provider Details

### Articles Providers

Allowlist categories:

- Dev/Docs: official documentation domains and docs-like pages
- Tutorial sites: freeCodeCamp, GeeksForGeeks, W3Schools, etc.
- Blog platforms: Medium, DEV, Hashnode

Query rewrite:

- Base query: user query `q`
- Add educational intent tokens (examples): `tutorial OR guide OR documentation OR examples`

Filters:

- Reject non-content/utility paths (examples): `/search`, `/tag/`, `/login`, `/signup`, `/about`, `/privacy`, `/terms`
- Reject obvious ad/redirect/tracking URLs

### Courses Providers

Platforms:

- Big MOOC: Coursera, edX, Udacity, FutureLearn
- Paid marketplaces: Udemy, Skillshare (direct course pages only)
- Free learning: Khan Academy, MIT OCW, freeCodeCamp, CS50, NPTEL
- Coding practice: LeetCode, HackerRank, Codeforces (practice pages allowed but labeled as “Practice”)

Query rewrite:

- Add course intent tokens: `course OR specialization OR bootcamp OR class`

Filters:

- Require course-like paths on known domains (examples): `/learn/`, `/course/`, `/specializations/`, `/professional-certificates/`, `/degrees/`
- Reject login/cart/checkout/community/blog/about pages

## API Contract

Keep `GET /api/search` shape stable. Add optional fields to each Article/Course item:

- `url` (string, required)
- `title` (string)
- `snippet` (string)
- `source` (string, e.g., domain)
- `provider` (string, e.g., `cse`, `ddg`, `api`)
- `contentType` (string, `article` | `course` | `practice`)

No changes required to the video payload.

## UI Design Direction (Search Page Only)

- Background: white
- Primary accent: blue-800
- Layout: single column with clear section headers and strong spacing rhythm
- Results: clean cards, minimal borders, subtle hover, consistent typography
- Interactions:
  - Interested: toggles saved state (visual highlight)
  - Uninterested: removes card immediately + persists hidden state

## Ranking

Ranking is deterministic and lightweight:

- Boost:
  - docs/tutorial/course keywords in title
  - known educational domains
- Penalize:
  - irrelevant intent keywords (reaction, meme, podcast, etc.)
  - utility pages (tags, category pages, navigation pages)

## Testing Plan

- Unit tests (backend):
  - URL filtering (reject search/login/etc.)
  - dedupe normalization
  - provider merge order correctness
- Frontend tests (behavioral/manual):
  - Mark Uninterested removes and persists across refresh
  - Mark Interested persists across refresh
  - Clicking Open navigates directly to `url`

