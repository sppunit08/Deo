/**
 * Prepares safe upload metadata from a browser File object.
 * Privacy rule: NEVER reads file bytes, PDF text, OCR, or image contents.
 */
export function buildDocumentRecord({ file, description, category, tags, folderId, isDemo = false }) {
  if (!file) {
    throw new Error('Please choose a file first.');
  }

  const cleanDescription = String(description || '').trim();
  if (!cleanDescription) {
    throw new Error('Please add a short description so Deo remembers this file.');
  }

  const parsedTags = parseTagInput(tags);
  const now = new Date().toISOString();
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    filename: file.name || 'document',
    fileType: file.type || inferMimeFromFilename(file.name),
    fileSize: typeof file.size === 'number' ? file.size : 0,
    uploadDate: now,
    updatedDate: now,
    description: cleanDescription,
    category: category || 'Personal',
    tags: parsedTags,
    folderId: folderId || 'personal',
    isDemo: Boolean(isDemo),
  };
}

export function parseTagInput(rawTags) {
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  return String(rawTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

export function inferMimeFromFilename(filename = '') {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  if (lower.endsWith('.txt')) return 'text/plain';
  return 'application/octet-stream';
}
