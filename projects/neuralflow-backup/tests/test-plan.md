# NeuralFlow — QA Test Plan

**Version:** 1.0  
**Date:** 2026-05-06  
**Author:** QA Engineer  
**Scope:** NeuralFlow AI startup demo — full-stack smoke + integration tests

---

## 1. Environment

| Item | Expected value |
|------|---------------|
| Runtime | Node.js (any LTS) |
| Entry point | `projects/neuralflow/src/server.js` |
| Port | **3000** |
| Base URL | `http://localhost:3000` |
| Static root | `projects/neuralflow/src/public/` |

---

## 2. Pre-flight: File Existence

All required files must be present before any runtime test is attempted.

| # | File path | Purpose |
|---|-----------|---------|
| F-1 | `projects/neuralflow/package.json` | Package manifest, dependency list |
| F-2 | `projects/neuralflow/src/server.js` | Express backend entrypoint |
| F-3 | `projects/neuralflow/src/index.html` | Frontend SPA shell |
| F-4 | `projects/neuralflow/src/styles.css` | Stylesheet referenced by index.html |

**Pass criteria:** All four files exist and are non-empty.

---

## 3. Server Startup

| # | Test | Pass criteria |
|---|------|--------------|
| S-1 | `node src/server.js` starts without error | Process exits 0 at startup — no `Error` or `EADDRINUSE` in stderr |
| S-2 | Listens on port 3000 | Port 3000 accepts TCP connections within 3 s of startup |
| S-3 | Console log on startup | Stdout contains `"NeuralFlow"` and `"3000"` |

---

## 4. Static File Serving

| # | Test | Method | Pass criteria |
|---|------|--------|--------------|
| ST-1 | Homepage `/` loads | `GET /` | HTTP 200, Content-Type contains `text/html`, body contains `NeuralFlow` |
| ST-2 | Stylesheet served | `GET /styles.css` | HTTP 200, Content-Type contains `text/css` |
| ST-3 | Unknown static file | `GET /nonexistent.xyz` | HTTP 404 (server does not crash) |

---

## 5. API Endpoints

### 5.1 GET /api/features

Response shape: `{ "features": [ { name, description }, … ] }` (wrapped object, NOT a bare array)

| # | Test | Pass criteria |
|---|------|--------------|
| A-1 | Status code | HTTP 200 |
| A-2 | Content-Type | `application/json` |
| A-3 | Response is a JSON object | Top-level value is an Object (not an Array) |
| A-4 | Object has `features` key | `response.features` exists |
| A-5 | `features` is a non-empty array | `Array.isArray(features) && features.length >= 1` |
| A-6 | Each item has `name` field | All elements contain a non-empty `name` string |
| A-7 | Each item has `description` field | All elements contain a non-empty `description` string |

### 5.2 GET /api/pricing

| # | Test | Pass criteria |
|---|------|--------------|
| B-1 | Status code | HTTP 200 |
| B-2 | Content-Type | `application/json` |
| B-3 | Response is a JSON array | Top-level value is an Array |
| B-4 | Array is non-empty | `length >= 1` |
| B-5 | Each tier has `name` field | Non-empty string |
| B-6 | Each tier has `price` field | Numeric or null (Enterprise) |
| B-7 | Each tier has `features` array | Non-empty array of strings |

### 5.3 POST /api/contact

| # | Test | Input | Pass criteria |
|---|------|-------|--------------|
| C-1 | Happy path | `{name, email, message}` all valid | HTTP 200, `{"success": true}` |
| C-2 | Missing `name` | `{email, message}` only | HTTP 400, `success: false`, `error` field present |
| C-3 | Missing `email` | `{name, message}` only | HTTP 400, `success: false` |
| C-4 | Missing `message` | `{name, email}` only | HTTP 400, `success: false` |
| C-5 | Invalid email format | `{name, email: "notanemail", message}` | HTTP 400, `success: false` |
| C-6 | Empty body | `{}` | HTTP 400, `success: false` |

### 5.4 Unknown API routes

| # | Test | Pass criteria |
|---|------|--------------|
| D-1 | `GET /api/unknown` | HTTP 404, JSON body with `success: false` |

---

## 6. Integration

| # | Test | Pass criteria |
|---|------|--------------|
| I-1 | Frontend calls `/api/features` on load | `fetch('/api/features')` present in index.html source |
| I-2 | Frontend calls `/api/pricing` on load | `fetch('/api/pricing')` present in index.html source |
| I-3 | Contact form targets `/api/contact` | Form `action="/api/contact"` or JS `fetch('/api/contact')` present |
| I-4 | Frontend fetch paths match server routes exactly | No typo / path mismatch between HTML and server.js |

---

## 7. Error Handling

| # | Test | Pass criteria |
|---|------|--------------|
| E-1 | Malformed JSON body to POST /api/contact | HTTP 400 with error message (does not 500) |
| E-2 | Server survives bad request | Server continues accepting requests after a bad request |

---

## 8. Test Execution Order

1. **File existence checks** (F-1 → F-4) — stop if any fail  
2. **Server startup** (S-1 → S-3) — stop if server won't start  
3. **Static file serving** (ST-1 → ST-3)  
4. **API endpoint tests** (A-1 → D-1)  
5. **Integration checks** (I-1 → I-4)  
6. **Error handling** (E-1 → E-2)  

---

## 9. Pass / Fail Thresholds

| Severity | Criteria | Ship decision |
|----------|----------|--------------|
| **Blocker** | Server won't start, homepage returns non-200, `/api/features` returns non-array | Do NOT ship |
| **Major** | Any validation endpoint returns wrong status code, missing required JSON field | Fix before ship |
| **Minor** | Integration partial (fetch fires but data unused), non-critical 4xx nuance | Ship with known issue, log ticket |

---

## 10. Out of Scope

- Authentication / authorisation  
- Load / performance testing  
- Cross-browser rendering  
- Accessibility audit  
- HTTPS / TLS configuration  
