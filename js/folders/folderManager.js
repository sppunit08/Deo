import { DEO_CONFIG } from '../config.js';

/**
 * Manages user-created and default folders in LocalStorage.
 */
export class FolderManager {
  constructor() {
    this.storageKey = DEO_CONFIG.STORAGE_KEYS.FOLDERS;
  }

  listFolders() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        this.saveFolders(DEO_CONFIG.DEFAULT_FOLDERS);
        return [...DEO_CONFIG.DEFAULT_FOLDERS];
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fall back to default folders if LocalStorage is unreadable.
    }
    return [...DEO_CONFIG.DEFAULT_FOLDERS];
  }

  saveFolders(folders) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(folders));
    } catch {
      // Ignore LocalStorage quota issues for folder cache.
    }
  }

  getFolderName(folderId) {
    const match = this.listFolders().find((folder) => folder.id === folderId);
    return match ? match.name : 'Personal';
  }

  createFolder(rawName) {
    const cleanName = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!cleanName) {
      throw new Error('Please enter a folder name.');
    }

    const folders = this.listFolders();
    const duplicate = folders.find(
      (folder) => folder.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      return duplicate;
    }

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `folder-${Date.now()}`;

    const id = folders.some((f) => f.id === slug) ? `${slug}-${Date.now()}` : slug;
    const created = { id, name: cleanName };
    folders.push(created);
    this.saveFolders(folders);
    return created;
  }
}
