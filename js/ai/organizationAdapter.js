import { tokenize } from '../search/normalize.js';
import { expandTokensWithVocabulary } from '../search/vocabulary.js';

/**
 * Metadata-only organization suggestion adapter.
 * Privacy guarantee: accepts ONLY filename, fileType, description, and existing folder/category names.
 * Never receives or inspects document binaries or extracted text.
 */
export class OrganizationAdapter {
  constructor() {
    this.remoteAvailable = false;
  }

  async checkRemoteAvailability() {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch('/api/ai/status', { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        this.remoteAvailable = false;
        return { available: false };
      }
      const data = await res.json();
      this.remoteAvailable = Boolean(data && data.available);
      return data;
    } catch {
      this.remoteAvailable = false;
      return { available: false };
    }
  }

  /**
   * Deterministic local metadata-based suggestion (works 100% offline with zero external API).
   */
  suggestLocally({ filename = '', description = '', folders = [] }) {
    const tokens = tokenize(`${description} ${filename}`, { removeStopwords: true });
    const { concepts } = expandTokensWithVocabulary(tokens);
    const conceptSet = new Set(concepts);

    let category = 'Personal';
    let targetFolderName = 'Personal';
    const suggestedTags = new Set();

    if (conceptSet.has('prescription') || conceptSet.has('doctor') || conceptSet.has('knee') || conceptSet.has('eye') || conceptSet.has('report')) {
      category = 'Medical';
      targetFolderName = 'Medical';
    } else if (conceptSet.has('aadhaar') || conceptSet.has('pan') || conceptSet.has('identity')) {
      category = 'Identity';
      targetFolderName = 'Identity';
    } else if (conceptSet.has('bill') || conceptSet.has('bank')) {
      category = 'Finance & Bills';
      targetFolderName = 'Finance & Bills';
    } else if (conceptSet.has('notes')) {
      category = 'Education';
      targetFolderName = 'Education';
    }

    for (const c of concepts) suggestedTags.add(c);
    for (const t of tokens.slice(0, 4)) suggestedTags.add(t);

    const matchedFolder = folders.find(
      (f) => f.name.toLowerCase() === targetFolderName.toLowerCase()
    ) || folders[0];

    return {
      source: 'local-rules',
      category,
      folderId: matchedFolder ? matchedFolder.id : 'personal',
      folderName: matchedFolder ? matchedFolder.name : targetFolderName,
      tags: Array.from(suggestedTags).slice(0, 5),
      note: 'Suggested locally from your description and filename.',
    };
  }

  async suggestOrganization({ filename, fileType, fileSize, description, folders, categories }) {
    const localSuggestion = this.suggestLocally({ filename, description, folders });

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const response = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          filename,
          fileType,
          fileSize,
          description,
          existingFolders: folders.map((f) => f.name),
          existingCategories: categories,
        }),
      });
      clearTimeout(timer);

      if (!response.ok) {
        return localSuggestion;
      }

      const data = await response.json();
      if (data && data.source === 'ai' && data.suggestion) {
        const matchedFolder = folders.find(
          (f) => f.name.toLowerCase() === String(data.suggestion.folderName || '').toLowerCase()
        );
        return {
          source: 'ai',
          category: data.suggestion.category || localSuggestion.category,
          folderId: matchedFolder ? matchedFolder.id : localSuggestion.folderId,
          folderName: matchedFolder ? matchedFolder.name : (data.suggestion.folderName || localSuggestion.folderName),
          tags: Array.isArray(data.suggestion.tags) && data.suggestion.tags.length > 0
            ? data.suggestion.tags
            : localSuggestion.tags,
          note: 'Smart suggestion based only on your description and filename. Review before applying.',
        };
      }
    } catch {
      // Fall back transparently to deterministic local suggestion.
    }

    return localSuggestion;
  }
}
