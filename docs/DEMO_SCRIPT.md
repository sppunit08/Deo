# Deo demo video script (maximum 3 minutes)

**Target length:** 2 minutes 40 seconds. **Audience:** hackathon reviewers. **Setup:** local `docker compose up --build`, current Chrome or Edge, clean browser profile, and clearly synthetic sample files only. Do not show real documents or personal metadata.

## Run of show

| Time | What to show | Narration |
| --- | --- | --- |
| 0:00-0:15 | Home screen and Deo title | "Deo helps people find important files by describing what they remember, instead of remembering a filename or folder." |
| 0:15-0:40 | Upload a synthetic file; enter a description and show the local category/folder suggestion | "I save this sample and describe it in my own words. Deo suggests a category using local rules. I review the suggestion before applying it." |
| 0:40-1:05 | Save, reload, then show the saved record | "The file and its metadata stay in this browser's IndexedDB. There is no account or cloud sync in this version." |
| 1:05-1:35 | Search by an English description, then by a filename; show an ambiguous search result and explicitly choose one | "Search uses the description and permitted metadata. When more than one file could match, Deo waits for me to choose." |
| 1:35-1:55 | Edit a description and move the record into a folder | "I can correct the description and organize the file without changing its contents." |
| 1:55-2:15 | If a supported browser microphone is available, demonstrate English speech and a Marwadi-style phrase; otherwise show the visible text-search fallback | "Voice support depends on the browser and its speech service. Text search remains available. Marwadi-style matching is best effort; this is not native Marwadi speech recognition." |
| 2:15-2:35 | Show privacy/architecture explanation and manual AI mode | "Deo never inspects document contents, and this version has no external AI provider. Browser speech services may process audio separately from Deo." |
| 2:35-2:40 | Closing title | "Deo: Your files. Just Ask." |

## Capture notes

- Keep the recording under 3:00; leave pauses out of the edit.
- Use the app's synthetic demo records or create new empty/test files. Never use a personal ID, medical record, bill, or other real document.
- Do not claim native Marwadi recognition, cloud backup, encryption, AI assistance, or successful microphone behavior unless the recording itself demonstrates it.
- If the browser cannot access a microphone, record the text fallback instead of staging or editing a voice result.
- Show no API keys or personal browser data. Do not enable optional AI; no provider is implemented.
