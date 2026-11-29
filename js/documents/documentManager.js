import { buildDocumentRecord, parseTagInput } from './upload.js';

/**
 * Coordinates document persistence, metadata updates, filtering, and clearly-labeled sample demo files.
 */
export class DocumentManager {
  constructor(repository, folderManager) {
    this.repository = repository;
    this.folderManager = folderManager;
  }

  async getAllDocuments() {
    const docs = await this.repository.listMetadata();
    return docs.map((doc) => ({
      ...doc,
      folderName: this.folderManager.getFolderName(doc.folderId),
    }));
  }

  async saveNewDocument({ file, description, category, tags, folderId, isDemo = false }) {
    const metadata = buildDocumentRecord({
      file,
      description,
      category,
      tags,
      folderId,
      isDemo,
    });
    return this.repository.saveDocument(metadata, file);
  }

  async updateDocumentDetails(id, { description, category, tags, folderId }) {
    const cleanDescription = String(description || '').trim();
    if (!cleanDescription) {
      throw new Error('Description cannot be empty.');
    }
    return this.repository.updateMetadata(id, {
      description: cleanDescription,
      category: category || 'Personal',
      tags: parseTagInput(tags),
      folderId: folderId || 'personal',
    });
  }

  async deleteDocument(id) {
    return this.repository.deleteDocument(id);
  }

  async getBlob(id) {
    return this.repository.getFileBlob(id);
  }

  /**
   * Loads realistic sample demo documents (SVG/text cards) so evaluators can test retrieval immediately.
   * All demo documents are explicitly marked isDemo: true.
   */
  async loadDemoSamples() {
    const existing = await this.getAllDocuments();
    const existingNames = new Set(existing.map((d) => d.filename));

    const samples = [
      {
        filename: 'demo-dr-sharma-knee-prescription.svg',
        type: 'image/svg+xml',
        svgTitle: 'DEMO SAMPLE — Knee Prescription',
        svgLines: [
          'Dr. R. Sharma (Orthopedic Clinic)',
          'Sample Demo Document Only',
          'For testing Deo voice search: goda ri parchi',
        ],
        description: 'Dr. Sharma knee prescription for grandfather — goda ri parchi',
        category: 'Medical',
        tags: ['parchi', 'doctor', 'goda', 'knee', 'prescription', 'dawai'],
        folderId: 'medical',
      },
      {
        filename: 'demo-dr-verma-eye-prescription.svg',
        type: 'image/svg+xml',
        svgTitle: 'DEMO SAMPLE — Eye Prescription',
        svgLines: [
          'Dr. A. Verma (Eye Care)',
          'Sample Demo Document Only',
          'For testing ambiguous parchi queries',
        ],
        description: 'Dr. Verma eye checkup prescription — aankh ri parchi',
        category: 'Medical',
        tags: ['parchi', 'doctor', 'eye', 'aankh', 'prescription'],
        folderId: 'medical',
      },
      {
        filename: 'demo-aadhaar-card-sample.svg',
        type: 'image/svg+xml',
        svgTitle: 'DEMO SAMPLE — Aadhaar Card',
        svgLines: [
          'Sample Demo Identity Card',
          'Not a real government document',
          'For testing Aadhaar retrieval',
        ],
        description: 'My Aadhaar identity card scan (Demo sample)',
        category: 'Identity',
        tags: ['aadhaar', 'aadhar', 'id', 'card', 'identity'],
        folderId: 'identity',
      },
      {
        filename: 'demo-college-notes-dbms.txt',
        type: 'text/plain',
        textContent:
          'DEMO SAMPLE — College Notes\n\nTopic: Database Normalization & Indexing\nThis is a sample text file for testing Deo retrieval.',
        description: 'College DBMS lecture notes for semester exam',
        category: 'Education',
        tags: ['college', 'notes', 'study', 'exam'],
        folderId: 'education',
      },
    ];

    let addedCount = 0;
    for (const sample of samples) {
      if (existingNames.has(sample.filename)) continue;
      const blob = sample.textContent
        ? new Blob([sample.textContent], { type: sample.type })
        : createDemoSvgBlob(sample.svgTitle, sample.svgLines);
      const file = new File([blob], sample.filename, { type: sample.type });
      await this.saveNewDocument({
        file,
        description: sample.description,
        category: sample.category,
        tags: sample.tags,
        folderId: sample.folderId,
        isDemo: true,
      });
      addedCount++;
    }

    return addedCount;
  }
}

function createDemoSvgBlob(title, lines) {
  const safeTitle = escapeXml(title);
  const bodyLines = lines
    .map(
      (line, idx) =>
        `<text x="48" y="${120 + idx * 36}" font-family="sans-serif" font-size="20" fill="#3f3b35">${escapeXml(line)}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="320" viewBox="0 0 720 320">
    <rect width="720" height="320" rx="16" fill="#fdfbf7" stroke="#141414" stroke-width="3"/>
    <text x="48" y="68" font-family="sans-serif" font-size="26" font-weight="bold" fill="#141414">${safeTitle}</text>
    ${bodyLines}
  </svg>`;

  return new Blob([svg], { type: 'image/svg+xml' });
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatFileSize(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
