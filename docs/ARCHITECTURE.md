# Deo architecture

## Overview

Deo is a browser application served by a small Node.js HTTP server. The frontend is plain HTML, CSS, and JavaScript modules; the server uses Node built-ins and serves the application and its local API routes from the same origin. Docker Compose builds the `node:22-alpine` image and publishes port 3000 by default.

```text
Browser
  ├─ HTML, CSS, JavaScript modules ← Node static server
  ├─ document metadata and file blobs → IndexedDB
  ├─ preferences and folder list → LocalStorage
  ├─ text queries → metadata-only search in JavaScript
  └─ local API routes → Node server
       ├─ /api/health
       └─ /api/ai/* → manual/unavailable response in this build
```

## Browser modules

- `js/app.js` coordinates views and user actions.
- `js/documents/upload.js` builds records from the selected file's name, MIME type, size, and user-entered metadata. Upload preparation does not read file bytes.
- `js/storage/database.js` creates IndexedDB stores for metadata and blobs. `js/storage/documentRepository.js` keeps their operations separate.
- `js/search/normalize.js`, `js/search/vocabulary.js`, and `js/search/searchEngine.js` normalize queries and match permitted metadata in the browser.
- `js/folders/folderManager.js` stores folders in LocalStorage.
- `js/voice/` wraps browser speech recognition and synthesis. Browser behavior and network use vary by platform.
- `js/ai/organizationAdapter.js` provides deterministic local rules. Its API calls are same-origin placeholders; this repository does not include a provider proxy.

The search engine does not read the stored blob object store. Text file preview is a separate, explicit open action in `js/documents/fileActions.js`; that path reads a text blob locally to render it in the preview. It does not send the text to the server or an AI provider.

## Server and container

`server/index.js` serves `/`, `/css/`, `/js/`, and `/assets/`, plus `/api/health` and the optional organization routes. With no `server/aiProxy` module present, the AI status route reports manual mode and suggestions report unavailable. The frontend's deterministic local suggestion remains usable.

The Dockerfile copies the server and frontend assets into the image and runs `node server/index.js`. Compose sets `PORT` and maps the same port to the host. No Nginx process, dependency installation, or API key is needed for the core app.

## Persistence and boundaries

- IndexedDB is scoped to the current browser origin and profile. There is no central database, login, or synchronization.
- Original blobs and metadata remain in that browser storage. The HTTP server has no file upload endpoint.
- Folder names and user preferences are stored separately in LocalStorage.
- Opening and downloading use browser Blob URLs. Sharing uses the browser Web Share API when available, otherwise it downloads the original file.
- Speech recognition may use a browser vendor service and can require a network connection.

## Current limitations

- No external AI integration is implemented. I wanted to explore all the possibilities I can do without using any AI. 
- Voice recognition and speech synthesis depend on browser support; regional language recognition is not guaranteed.
- No cross-device sync, account system, encryption claim, backup, or hosting/deployment configuration is included. The prototype is all to demonstrate what the core flow will eventually look like. 
- The server is intended for local prototype use; deployment security and production hardening have not been audited.
