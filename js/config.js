/**
 * Application-wide configuration and defaults for Deo.
 * Core retrieval and storage run 100% locally in the browser.
 */

export const DEO_CONFIG = Object.freeze({
  DB_NAME: 'deo-files-db',
  DB_VERSION: 1,
  STORES: {
    DOCUMENTS: 'documents',
    BLOBS: 'blobs',
  },
  STORAGE_KEYS: {
    PREFERENCES: 'deo.preferences.v1',
    FOLDERS: 'deo.folders.v1',
  },
  CATEGORIES: [
    'Medical',
    'Identity',
    'Finance & Bills',
    'Education',
    'Legal & Property',
    'Personal',
  ],
  DEFAULT_FOLDERS: [
    { id: 'medical', name: 'Medical' },
    { id: 'identity', name: 'Identity' },
    { id: 'bills', name: 'Finance & Bills' },
    { id: 'education', name: 'Education' },
    { id: 'personal', name: 'Personal' },
  ],
  DEFAULT_PREFERENCES: {
    speechLang: 'en-IN',
    voiceReplyEnabled: true,
    largeText: false,
    aiMode: 'both', // Manual / No-AI always available; AI suggestions optional
  },
  SEARCH: {
    MIN_SCORE: 18,
    AMBIGUITY_RATIO: 0.78,
    AMBIGUITY_MARGIN: 14,
    MAX_CANDIDATES: 3,
  },
});
