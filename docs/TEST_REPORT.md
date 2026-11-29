# Deo test report

This report separates checks performed in the current completion work from historical handover reports. It does not treat source-code inspection as proof of end-to-end browser behavior.

## Automated tests — performed

Command:

```sh
node tests/runAllTests.mjs
```

Result: **PASS, 38/38 assertions** across normalization (5), metadata retrieval (29), and voice fallback (4) suites. Retrieval assertions include English, Hindi, Hinglish, Marwadi style text queries, ambiguous queries that must not auto-select, no-result handling, filename/category matching, and ignoring non-metadata fields such as a test blob.

These are Node tests over synthetic data. They do not exercise IndexedDB, actual files, a live browser microphone, or browser speech services.

## Docker checks — performed

The current local Dockerfile and Compose configuration were used for a no-cache build and a forced container recreation:

```sh
docker compose build --no-cache
docker compose up -d --force-recreate
```

Result: **PASS.** The image built and the new container started on host port 3000 with no API key. `docker compose ps` showed it running with zero restarts at check time. The following local requests returned HTTP 200:

- `/api/health` — `{"ok":true,"service":"deo"}`
- `/` — application HTML
- `/css/style.css`, `/js/app.js`, `/js/ai/organizationAdapter.js`, `/assets/logo.svg` — static assets
- `/api/ai/status` — `available:false`, `mode:"manual"`
- `POST /api/ai/suggest` — `source:"unavailable"`

This verifies container startup and HTTP endpoints, not browser interaction or data persistence across container restarts. User files are stored by the browser, not in the container.

Compose validation command: `docker compose config` — **PASS**.

## Submission PDF checks — performed

The pitch deck PDF was generated and visually reviewed after rendering all 10 pages. `pdfinfo` reported 10 pages, 960 x 540 pt per page, and 20,054 bytes. `pypdf` extracted 6,590 characters of selectable text and found five source-link annotations. The file is below the 30-page and 10 MB limits.

## Browser tests — performed with synthetic data

The browser checks used two zero-byte synthetic `.dat` files in an isolated Edge InPrivate profile and the app's clearly labeled synthetic demo records in the in-app browser. No document contents were inspected.

- Upload, description entry, local category/folder/tag suggestion, manual suggestion application, save, and reload persistence: **PASS**.
- Search by synthetic filename and description: **PASS**.
- Open and download synthetic file: **PASS**. The unsupported `.dat` preview displayed its fallback and an original-file link; the downloaded test file was synthetic.
- Edit synthetic description and move the record into a test folder: **PASS**.
- Ambiguity handling: **PASS**. `doctor ri parchi` returned two synthetic prescriptions, did not open one automatically, and allowed an explicit selection. English query `show my Aadhaar card` returned the matching synthetic sample.
- Text fallback after microphone unavailability: **PASS**. The browser displayed “No microphone was found on this device. You can type your search below,” and text search completed successfully.
- Deletion: **PASS**. The app displayed an irreversible confirmation for each of the two synthetic zero-byte records; after explicit confirmation both were deleted and the app showed no documents saved.
- Footer credit: **PASS**. The requested footer text appeared in Home, How it works, and My files views.
- Responsive layout: **PARTIAL**. A browser screenshot at approximately 860 px viewport width showed the How it works content in a two-column layout. A narrow/mobile viewport was not independently tested.
- Live voice recognition and microphone denial behavior: **NOT VERIFIED**. The current in-app browser reported no microphone available. The user said a microphone test was completed, but the result was not exposed in the page state observed here. No successful transcript or denial-specific result is claimed.

These are manual browser checks; they do not prove behavior across browser versions, devices, speech services, or production deployment.

## Historical reports — not independently verified here

The project handover reported earlier E2E checks for upload, saving, persistence, metadata-only search, ambiguity handling, folders, file actions, privacy checks, and responsive layout. It also included six manual user reports: Chrome microphone permission, English voice search, Marwadi style voice search, ambiguity requiring selection, text search, and voice replies toggle. Those reports are retained as history, not counted as tests performed for this report. The user separately reported completing a microphone test during this phase; its result was not visible in the inspected browser state.

## Not tested

- Successful live speech transcription or the browser vendor's speech-service network behavior.
- External AI success, invalid-key, timeout, or rate-limit behavior; no provider integration exists.
- Security hardening for internet-facing production deployment.
- Official hackathon requirements or deadlines; the original Round 1, Round 2, and Round 3 source documents were not found in the project workspace.
