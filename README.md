# Deo — Your files. Just Ask.

Deo is a voice first personal file organizer. Save a file with a description you provide, then find it later using text or browser speech recognition. Deo searches descriptions and permitted metadata; it does not use document contents to organize or retrieve files.

## Features

- Save original files and descriptions in this browser's IndexedDB storage.
- Search by description, filename, category, tags, and folder, including English, Hindi, Hinglish, and best effort Marwadi style wording.
- Use browser speech recognition when available, or edit the transcript and search by text.
- Create folders, choose categories, edit descriptions and tags, and move files between folders.
- Preview, download, share where supported, and delete files.
- Get deterministic local category and folder suggestions based on the filename and description. Review and apply a suggestion yourself.
- Use the core app without an API key or external AI service.

## Requirements

- Docker Engine with Docker Compose (recommended), or Node.js 22 or newer for running the server directly.
- A current browser with IndexedDB for saving files.
- Chrome or Edge is recommended for speech recognition. Support varies by browser, operating system, language, and connection. Text search remains available if speech recognition is unavailable or denied.

## Start with Docker Compose

From the project directory:

```sh
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). To run the container in the background, add `-d`. Stop it with:

```sh
docker compose down
```

No `.env` file or API key is required. To change the published port, copy `.env.example` to `.env` and set `PORT` to an available port. For example, `PORT=3001` serves the app at `http://localhost:3001`.

## Run with Node.js

```sh
node server/index.js
```

Then open [http://localhost:3000](http://localhost:3000). Set `PORT` in the environment to use a different port. The server uses Node built-ins and has no npm install step.

## Use Deo

1. Choose **Save a new file** and select a file.
2. Enter a short description in your own words. You can type it or use **Speak description** when browser speech recognition is available.
3. Choose a category and folder, or ask for a local suggestion based on the filename and description. Suggestions are not applied until you select **Apply suggestion**.
4. Save the file. Search later by filename, description, category, tag, or folder. Ambiguous matches require you to choose a result.

The **My files** view supports filtering, editing metadata, moving files, opening, downloading, sharing where supported, and deletion. Sample demo files are optional and are explicitly marked as samples.

## Browser and storage limitations

- Files and metadata are stored in IndexedDB for this browser origin on this device. Deo has no account or sync service; data does not automatically move to another browser or device.
- Clearing site data, removing the browser profile, or browser storage eviction can delete saved files. Keep independent backups of important originals.
- Voice recognition uses the browser's Web Speech implementation. It may require microphone permission and a network connection and may process audio through a browser vendor's speech service. Deo does not claim native Marwadi recognition; Marwadi style text matching is best effort.
- Speech replies use the browser's SpeechSynthesis API and can be disabled.
- The page requests the Montserrat font from Google Fonts. If that resource is unavailable, the local system font fallback is used.
- There is no external AI integration in this version. Smart organization is deterministic local rules, not a generative AI service.
- Deo does not claim encryption or cross device backup.

## Troubleshooting

- **Port 3000 is busy:** set `PORT` in `.env` (for example, `PORT=3001`) and restart Compose.
- **The page does not load:** check `docker compose ps` and `docker compose logs`; confirm that the selected port is reachable.
- **Files do not persist:** use the same browser profile and origin, and check that browser site storage is enabled and has space.
- **Microphone does not start:** allow microphone access for localhost, use a supported browser, and retry. Type the query if speech recognition is unavailable.
- **Speech reports a network error:** the browser speech service may need an internet connection. Text search is independent of microphone access.
- **A suggestion is unavailable:** the local deterministic rules still return suggestions; you can also choose the category, folder, and tags manually.

## Tests

Run the automated checks with:

```sh
node tests/runAllTests.mjs
```

See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for the checks performed, their limits, and browser verification status.

## Project documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Privacy](docs/PRIVACY.md)
- [Test report](docs/TEST_REPORT.md)

## Hackathon materials

- [Three-minute demo script](docs/DEMO_SCRIPT.md)
- [Pitch deck outline and content](docs/PITCH_DECK_OUTLINE.md)
- [Pitch deck PDF](output/pdf/deo-pitch-deck.pdf)

Official Round 1, Round 2, and Round 3 competition documents were not present in the project workspace when this README was prepared. Treat deadlines and submission rules as unverified until checked against the original competition documents.
