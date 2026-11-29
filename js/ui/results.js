import { formatDate, formatFileSize } from '../documents/documentManager.js';

/**
 * Renders retrieval results safely without ever automatically opening an uncertain file.
 */
export function renderSearchResults({
  sectionEl,
  headingEl,
  containerEl,
  result,
  onAction,
}) {
  containerEl.innerHTML = '';

  if (!result || result.status === 'empty_query') {
    sectionEl.hidden = true;
    return;
  }

  sectionEl.hidden = false;

  if (result.status === 'no_results') {
    headingEl.textContent = 'No matching file found';
    const box = document.createElement('div');
    box.className = 'empty-state';
    const p1 = document.createElement('p');
    p1.textContent = `No saved file matched "${result.originalQuery}".`;
    const p2 = document.createElement('p');
    p2.className = 'muted-text';
    p2.textContent = 'Check or edit the words above, try speaking again, or browse My files.';
    box.append(p1, p2);
    containerEl.appendChild(box);
    return;
  }

  if (result.status === 'ambiguous') {
    headingEl.textContent = 'Multiple files could match — please choose one';
    const prompt = document.createElement('p');
    prompt.className = 'muted-text';
    prompt.textContent = 'Deo never opens an uncertain file automatically. Choose the exact document below:';
    containerEl.appendChild(prompt);

    result.candidates.forEach((candidate, idx) => {
      containerEl.appendChild(
        buildResultCard(candidate, {
          badgeText: `Option ${idx + 1}`,
          badgeClass: 'is-ambiguous',
          isPrimary: false,
          onAction,
        })
      );
    });
    return;
  }

  // Confident match
  headingEl.textContent = 'Best matching file';
  containerEl.appendChild(
    buildResultCard(result.primary, {
      badgeText: 'Best match',
      badgeClass: '',
      isPrimary: true,
      onAction,
    })
  );

  if (result.alternatives && result.alternatives.length > 0) {
    const altLabel = document.createElement('p');
    altLabel.className = 'muted-text';
    altLabel.textContent = 'Other close matches:';
    containerEl.appendChild(altLabel);

    for (const alt of result.alternatives) {
      containerEl.appendChild(
        buildResultCard(alt, {
          badgeText: 'Alternative',
          badgeClass: 'is-alt',
          isPrimary: false,
          onAction,
        })
      );
    }
  }
}

function buildResultCard(candidate, { badgeText, badgeClass, isPrimary, onAction }) {
  const { doc, matchedFields } = candidate;
  const card = document.createElement('article');
  card.className = `result-card${isPrimary ? ' is-primary' : ''}`;

  const top = document.createElement('div');
  top.className = 'result-card-top';

  const titleWrap = document.createElement('div');
  const title = document.createElement('h3');
  title.className = 'doc-title';
  title.textContent = doc.description;

  const meta = document.createElement('p');
  meta.className = 'doc-meta';
  meta.textContent = `${doc.filename} • ${doc.category} • Folder: ${doc.folderName || 'Personal'} • Saved ${formatDate(doc.uploadDate)} • ${formatFileSize(doc.fileSize)}`;
  titleWrap.append(title, meta);

  const badge = document.createElement('span');
  badge.className = `result-badge ${badgeClass}`.trim();
  badge.textContent = doc.isDemo ? `${badgeText} · Demo` : badgeText;

  top.append(titleWrap, badge);

  const reason = document.createElement('p');
  reason.className = 'muted-text';
  reason.textContent = matchedFields.length > 0
    ? `Matched in: ${matchedFields.join(', ')}`
    : 'Matched from your saved details';

  const actions = createDocActionButtons(doc, onAction, { primaryOpen: true });

  card.append(top, reason, actions);
  return card;
}

export function createDocActionButtons(doc, onAction, { primaryOpen = false } = {}) {
  const row = document.createElement('div');
  row.className = 'doc-actions';

  const specs = [
    { action: 'open', label: 'Open file', cls: primaryOpen ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm' },
    { action: 'download', label: 'Download', cls: 'btn btn-ghost btn-sm' },
    { action: 'share', label: 'Share', cls: 'btn btn-ghost btn-sm' },
    { action: 'edit', label: 'Edit details', cls: 'btn btn-ghost btn-sm' },
    { action: 'delete', label: 'Delete', cls: 'btn btn-ghost btn-sm' },
  ];

  for (const spec of specs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = spec.cls;
    btn.textContent = spec.label;
    btn.addEventListener('click', () => onAction(spec.action, doc));
    row.appendChild(btn);
  }

  return row;
}
