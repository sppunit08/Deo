import { DEO_CONFIG } from '../config.js';
import { openDeoDatabase, mapStorageError } from './database.js';

/**
 * Persistence layer for Deo documents.
 * Strictly separates metadata records from binary file blobs.
 */
export class DocumentRepository {
  async listMetadata() {
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DEO_CONFIG.STORES.DOCUMENTS, 'readonly');
      const store = tx.objectStore(DEO_CONFIG.STORES.DOCUMENTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = Array.isArray(req.result) ? req.result : [];
        records.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        resolve(records);
      };
      req.onerror = () => reject(new Error(mapStorageError(req.error)));
    });
  }

  async getMetadataById(id) {
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DEO_CONFIG.STORES.DOCUMENTS, 'readonly');
      const req = tx.objectStore(DEO_CONFIG.STORES.DOCUMENTS).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(new Error(mapStorageError(req.error)));
    });
  }

  async saveDocument(metadata, fileBlob) {
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        [DEO_CONFIG.STORES.DOCUMENTS, DEO_CONFIG.STORES.BLOBS],
        'readwrite'
      );

      tx.objectStore(DEO_CONFIG.STORES.DOCUMENTS).put(metadata);
      tx.objectStore(DEO_CONFIG.STORES.BLOBS).put({
        id: metadata.id,
        blob: fileBlob,
      });

      tx.oncomplete = () => resolve(metadata);
      tx.onerror = () => reject(new Error(mapStorageError(tx.error)));
      tx.onabort = () => reject(new Error(mapStorageError(tx.error)));
    });
  }

  async updateMetadata(id, patch) {
    const existing = await this.getMetadataById(id);
    if (!existing) {
      throw new Error('Document record not found.');
    }
    const updated = {
      ...existing,
      ...patch,
      id: existing.id,
      updatedDate: new Date().toISOString(),
    };
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DEO_CONFIG.STORES.DOCUMENTS, 'readwrite');
      tx.objectStore(DEO_CONFIG.STORES.DOCUMENTS).put(updated);
      tx.oncomplete = () => resolve(updated);
      tx.onerror = () => reject(new Error(mapStorageError(tx.error)));
    });
  }

  async getFileBlob(id) {
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DEO_CONFIG.STORES.BLOBS, 'readonly');
      const req = tx.objectStore(DEO_CONFIG.STORES.BLOBS).get(id);
      req.onsuccess = () => resolve(req.result ? req.result.blob : null);
      req.onerror = () => reject(new Error(mapStorageError(req.error)));
    });
  }

  async deleteDocument(id) {
    const db = await openDeoDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        [DEO_CONFIG.STORES.DOCUMENTS, DEO_CONFIG.STORES.BLOBS],
        'readwrite'
      );
      tx.objectStore(DEO_CONFIG.STORES.DOCUMENTS).delete(id);
      tx.objectStore(DEO_CONFIG.STORES.BLOBS).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(new Error(mapStorageError(tx.error)));
    });
  }
}
