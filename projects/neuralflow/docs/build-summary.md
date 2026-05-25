# NeuralFlow — Build Summary

## What Was Built

A fictional AI startup landing page with a supporting REST API, running on a single Express.js server at `http://localhost:3000`.

### Files

| File | Purpose |
|---|---|
| `src/index.html` | Full landing page (hero, features, pricing, contact form) |
| `src/styles.css` | Dark-theme stylesheet |
| `src/server.js` | Express.js API + static file serving |
| `README.md` | How to run instructions |
| `tests/test-plan.md` | QA test plan |
| `tests/report.md` | QA test report (12 PASS / 4 PARTIAL / 1 FAIL → fixed post-review) |

---

## Architecture Decisions

### Single server serves both static files and API
`express.static` serves `src/` from the same process that handles `/api/*` routes. This keeps the setup to a single `node src/server.js` command with no proxy or separate dev server needed.

### Static HTML with API as progressive enhancement
The landing page renders fully from static HTML — no framework, no build step. The API endpoints (`/api/features`, `/api/pricing`) exist and return structured data, designed for a future dynamic client or mobile app. This keeps the page fast and indexable while keeping the API contract intact.

### CORS enabled globally
`cors()` middleware is applied unconditionally so the API is callable from any origin. Appropriate for a public-facing startup API; would be locked down in production.

### No database
Contact form submissions are logged to stdout only. For a real product this would write to a database or forward to a CRM. Kept simple per the scope of this build.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/features` | Returns 3 AI feature objects `{id, name, description, icon}` |
| GET | `/api/pricing` | Returns 3 pricing tier objects `{id, name, price, features[], cta}` |
| POST | `/api/contact` | Accepts `{name, email, message}`, validates fields, logs to console |

---

## QA Results Summary

Reviewed by QA agent after both frontend and backend were complete.

- **12 PASS** — all endpoints present and correct, contact form POSTs JSON, static file serving works, HTML structure complete
- **4 PARTIAL** — API data fetched on page load but only logged (not used to re-render static cards; by design)
- **1 FAIL (fixed)** — `POST /api/contact` returned `{success: true}` on missing fields; fixed with 400 validation

See `tests/report.md` for the full checklist.

---

## How to Run

```bash
npm install
node src/server.js
```

Then open `http://localhost:3000` in a browser.
