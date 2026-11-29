# Deo privacy and data handling

## Design goal

Deo searches metadata that the user supplies. It does not read document contents to index, classify, summarize, or retrieve files. Uploaded document contents are never transmitted to an AI service. This build has no external AI provider integration.

## What is stored

The browser stores each original file blob and a separate metadata record in IndexedDB. Metadata includes the original filename, file type, file size, upload date, user-entered description, category, tags, and folder ID. Folder names and preferences are kept in LocalStorage. Storage belongs to the current browser origin and profile on the current device; Deo does not synchronize it.

## Content handling

- Upload preparation records the selected file's name, type, and size; it does not read file bytes, run OCR, extract PDF text, or scan images.
- Search examines descriptions, filenames, categories, tags, folder names, and the user's query. It does not query the file blob store.
- The explicit local preview for a `text/*` file reads that blob in the browser to display it. This is a user-requested viewing action, not indexing or AI processing. No preview content is sent to the Deo server or an AI service.
- Image and PDF previews use browser Blob URLs. Download and sharing actions are user initiated.
- No uploaded file binary or document content is sent to an AI service. No AI provider is configured or implemented in this repository.

## Network behavior

- The local Node server serves the app and its same-origin health/manual organization routes. There is no file upload route.
- When the user requests an organization suggestion, the frontend sends the filename, MIME type, file size, user description, and existing folder/category names to the same-origin `/api/ai/suggest` route. In this build the route returns `unavailable`; deterministic local rules provide the suggestion. There is no external AI request.
- The HTML requests Montserrat from Google Fonts. This is a third-party font resource and is not involved in file search or AI.
- Browser speech recognition may require a network connection and may process audio through a browser vendor's speech service. This varies by browser and platform; it is separate from an AI file-organization integration. Use typed search if you do not want to use browser speech recognition.

## User control and limitations

Descriptions and organization suggestions can be reviewed or edited. Suggestions require an explicit **Apply suggestion** action. Users can delete a saved record and its blob from the current browser storage.

Clearing browser site data or losing the browser profile can remove files. Keep independent backups of important originals. Deo does not claim encryption, remote backup, or cross-device synchronization. Browser extensions, the operating system, browser vendor services, and device backups are outside Deo's control.
