import { DEO_CONFIG } from '../config.js';

/**
 * Opens or upgrades the IndexedDB database used to store document metadata and file blobs.
 * Blobs are stored in a dedicated object store so metadata search never reads file binaries.
 */
export function openDeoDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DEO_CONFIG.DB_NAME, DEO_CONFIG.DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(DEO_CONFIG.STORES.DOCUMENTS)) {
        const docStore = db.createObjectStore(DEO_CONFIG.STORES.DOCUMENTS, { keyPath: 'id' });
        docStore.createIndex('uploadDate', 'uploadDate', { unique: false });
        docStore.createIndex('folderId', 'folderId', { unique: false });
      }
      if (!db.objectStoreNames.contains(DEO_CONFIG.STORES.BLOBS)) {
        db.createObjectStore(DEO_CONFIG.STORES.BLOBS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open local document database.'));
  });
}

export function mapStorageError(err) {
  if (!err) return 'Unable to access browser storage.';
  if (err.name === 'QuotaExceededError' || /quota/i.test(err.message || '')) {
    return 'Browser storage is full. Please delete older unused files or free up device space.';
  }
  return err.message || 'Local storage operation failed.';
}
