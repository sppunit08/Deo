import { formatDate, formatFileSize } from '../documents/documentManager.js';
import { createDocActionButtons } from './results.js';

/**
 * Renders quick-access documents, folder tiles, select options, and the My Files library.
 */
export function renderQuickAccess(containerEl, documents, onAction) {
  containerEl.innerHTML = '';
  const recent = documents.slice(0, 4);

  if (recent.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const p = document.createElement('p');
    p.textContent = 'No documents saved yet. Tap "Save a new file" above or load sample demo files in My files.';
    empty.appendChild(p);
    containerEl.appendChild(empty);
    return;
  }

  for (const doc of recent) {
    containerEl.appendChild(buildDocumentCard(doc, onAction));
  }
}

export function renderHomeFolders(containerEl, folders, documents, onOpenFolder) {
  containerEl.innerHTML = '';
  for (const folder of folders) {
    const count = documents.filter((d) => d.folderId === folder.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'folder-tile';

    const name = document.createElement('span');
    name.className = 'folder-tile-name';
    name.textContent = folder.name;

    const sub = document.createElement('span');
    sub.className = 'folder-tile-count';
    sub.textContent = `${count} ${count === 1 ? 'file' : 'files'}`;

    btn.append(name, sub);
    btn.addEventListener('click', () => onOpenFolder(folder.id));
    containerEl.appendChild(btn);
  }
}

export function renderLibrary({
  listEl,
  statsEl,
  foldersBarEl,
  documents,
  folders,
  activeFolderId,
  activeCategory,
  filterText,
  onSelectFolder,
  onAction,
}) {
  // Folder pills
  foldersBarEl.innerHTML = '';
  const allPill = document.createElement('button');
  allPill.type = 'button';
  allPill.className = `folder-pill${activeFolderId === 'all' ? ' is-active' : ''}`;
  allPill.textContent = `All (${documents.length})`;
  allPill.addEventListener('click', () => onSelectFolder('all'));
  foldersBarEl.appendChild(allPill);

  for (const folder of folders) {
    const count = documents.filter((d) => d.folderId === folder.id).length;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `folder-pill${activeFolderId === folder.id ? ' is-active' : ''}`;
    pill.textContent = `${folder.name} (${count})`;
    pill.addEventListener('click', () => onSelectFolder(folder.id));
    foldersBarEl.appendChild(pill);
  }

  const query = String(filterText || '').trim().toLowerCase();
  const filtered = documents.filter((doc) => {
    if (activeFolderId !== 'all' && doc.folderId !== activeFolderId) return false;
    if (activeCategory !== 'all' && doc.category !== activeCategory) return false;
    if (!query) return true;
    const haystack = [
      doc.description,
      doc.filename,
      doc.category,
      doc.folderName,
      ...(Array.isArray(doc.tags) ? doc.tags : []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  statsEl.textContent = `Showing ${filtered.length} of ${documents.length} saved ${documents.length === 1 ? 'document' : 'documents'}`;
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const p = document.createElement('p');
    p.textContent = documents.length === 0
      ? 'Your library is empty. Save a document or click "Load sample demo files".'
      : 'No documents match your current folder or filter.';
    empty.appendChild(p);
    listEl.appendChild(empty);
    return;
  }

  for (const doc of filtered) {
    listEl.appendChild(buildDocumentCard(doc, onAction));
  }
}

export function populateSelectOptions(selectEl, options, { includeAll = false, allLabel = 'All' } = {}) {
  const prevValue = selectEl.value;
  selectEl.innerHTML = '';
  if (includeAll) {
    const opt = document.createElement('option');
    opt.value = 'all';
    opt.textContent = allLabel;
    selectEl.appendChild(opt);
  }
  for (const item of options) {
    const opt = document.createElement('option');
    opt.value = typeof item === 'string' ? item : item.id;
    opt.textContent = typeof item === 'string' ? item : item.name;
    selectEl.appendChild(opt);
  }
  if (prevValue && Array.from(selectEl.options).some((o) => o.value === prevValue)) {
    selectEl.value = prevValue;
  }
}

function buildDocumentCard(doc, onAction) {
  const item = document.createElement('article');
  item.className = 'doc-item';

  const header = document.createElement('div');
  header.className = 'doc-item-header';

  const title = document.createElement('h3');
  title.className = 'doc-title';
  title.textContent = doc.description;
  header.appendChild(title);

  if (doc.isDemo) {
    const demoBadge = document.createElement('span');
    demoBadge.className = 'tag-pill';
    demoBadge.textContent = 'Demo sample';
    header.appendChild(demoBadge);
  }

  const meta = document.createElement('p');
  meta.className = 'doc-meta';
  meta.textContent = `${doc.filename} • ${doc.category} • ${doc.folderName || 'Personal'} • ${formatDate(doc.uploadDate)} • ${formatFileSize(doc.fileSize)}`;

  item.append(header, meta);

  if (Array.isArray(doc.tags) && doc.tags.length > 0) {
    const tagRow = document.createElement('div');
    tagRow.className = 'tag-row';
    for (const tag of doc.tags.slice(0, 6)) {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.textContent = tag;
      tagRow.appendChild(pill);
    }
    item.appendChild(tagRow);
  }

  item.appendChild(createDocActionButtons(doc, onAction));
  return item;
}
