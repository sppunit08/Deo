# Deo pitch deck: outline and content

**Audience:** hackathon reviewers. **Proposed length:** 9 slides. This outline reflects the current prototype and the supplied handover. Official Round 1, Round 2, and Round 3 source documents were not present in the workspace, so competition-specific criteria and deadlines still need confirmation.

## 1. Deo: Your files. Just Ask.

Voice-first, metadata-only personal file organizer. Core application runs locally without an AI key.

## 2. Problem

People may remember what a file is about but not its name or folder. This is a product problem statement from the project concept, not a validated user-research finding. No interviews, survey, or customer outcomes are claimed.

## 3. Solution and workflow

Save a file, describe it, then search with text or browser speech. The application searches user descriptions and metadata, makes suggestions using local rules, and asks the user to choose when multiple files match.

## 4. Product and privacy design

Vanilla HTML/CSS/JavaScript, a Node.js static/API server, Docker Compose, browser IndexedDB storage, and deterministic metadata search. Normal save and search flows do not inspect document contents. There is no external AI provider, account, synchronization, or encryption claim in this version.

## 5. Addressable market: context, not a TAM claim

India's Ministry of Statistics and Programme Implementation projected 137.9 million residents aged 60+ in 2021 and 193.8 million in 2031. TRAI reported 1,028.61 million internet subscriptions at December 2025; subscriptions are not unique people or a Deo market estimate. These figures provide demographic and digital-access context only. Deo's reachable segment, willingness to pay, and market size have not been measured. A bottom-up estimate requires a defined geography, eligible households, adoption evidence, and tested pricing.

Sources: MOSPI, *Elderly in India 2021*, Table 3.1: https://mospi.gov.in/sites/default/files/publication_reports/Elderly%20in%20India%202021.pdf. TRAI, *The Indian Telecom Services Performance Indicators, October-December 2025*: https://www.trai.gov.in/sites/default/files/2026-03/PR_No.32of2026.pdf.

## 6. Evidence and current limits

38/38 automated assertions passed in 3 Node suites. A no-cache Docker build and manual-mode routes passed. Browser testing with synthetic data demonstrated upload, local suggestion, save/reload, metadata search, ambiguous-result selection, editing, folder move, and download. Live speech remains browser-dependent; the current in-app browser reported no microphone. Responsive behavior at a narrow mobile viewport is not yet independently verified. No user research or product-market evidence is claimed.

## 7. Dependencies, cost, and risk

- Runtime: Node.js and Docker; local development can run without an npm install step.
- Storage: IndexedDB in one browser profile and origin. Browser cleanup or storage eviction can remove the saved copy; there is no sync or cloud recovery.
- Voice: Web Speech API support varies. MDN notes that some browsers use a server-based recognition engine and send audio to a web service. Microphone access and network availability may be required.
- Fonts: the page requests Montserrat from Google Fonts, with system fallback.
- Costs: no external AI API or key is used by the prototype. Hosting, domain, maintenance, and any later speech or AI services are not priced. Provider terms, network availability, and speech-data handling must be reviewed before launch.

Sources: MDN, SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition. MDN, Using the Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API. Google Fonts setup: https://developers.google.com/fonts/docs/getting_started.

## 8. Go-to-market hypothesis and next steps

Start with a small, consent-based pilot involving families who support older relatives, recruited through community or digital-literacy groups. Learn whether descriptions, folder suggestions, and safe ambiguity handling help people retrieve files. Do not claim partner access, demand, or willingness to pay. Track task completion and errors with synthetic data or explicit participant consent, then test pricing before estimating revenue.

## 9. Round 3 continuation

Continue the Round 2 concept by improving accessibility, text-search quality, predictable metadata organization, browser compatibility, export/backup guidance, and measured multilingual usability. Keep the no-AI core intact. Reassess any cloud sync, encryption, or AI feature separately with a documented security design, costs, and failure behavior. These are proposed work items, not current features.
