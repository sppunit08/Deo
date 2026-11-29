import { DEO_CONFIG } from '../config.js';
import { normalizeText, tokenize, editDistance } from './normalize.js';
import { expandTokensWithVocabulary, getConceptsForToken } from './vocabulary.js';

/**
 * Metadata-only retrieval engine.
 * Operates exclusively on user-provided metadata (description, tags, filename, category, folderName).
 * Never accesses file binaries or document contents.
 */

const ALLOWED_METADATA_FIELDS = [
  'id',
  'filename',
  'fileType',
  'fileSize',
  'uploadDate',
  'description',
  'category',
  'tags',
  'folderId',
  'folderName',
];

function sanitizeMetadataRecord(record, folderNameLookup) {
  const clean = {};
  for (const key of ALLOWED_METADATA_FIELDS) {
    if (key in record) clean[key] = record[key];
  }
  if (!clean.folderName && folderNameLookup) {
    clean.folderName = folderNameLookup(clean.folderId);
  }
  return clean;
}

function tokensMatchFuzzy(queryToken, targetToken) {
  if (queryToken === targetToken) return 'exact';
  if (targetToken.length >= 4 && queryToken.length >= 4) {
    if (targetToken.startsWith(queryToken) || queryToken.startsWith(targetToken)) {
      return 'prefix';
    }
  }
  const maxDist = queryToken.length >= 8 ? 2 : queryToken.length >= 5 ? 1 : 0;
  if (maxDist > 0 && Math.abs(queryToken.length - targetToken.length) <= maxDist) {
    if (editDistance(queryToken, targetToken) <= maxDist) {
      return 'fuzzy';
    }
  }
  return null;
}

function scoreFieldTokens(queryTokens, queryConcepts, fieldText, weight) {
  const normalizedField = normalizeText(fieldText);
  if (!normalizedField) return { score: 0, matchedTokens: [] };

  const fieldTokens = tokenize(normalizedField, { removeStopwords: false });
  const fieldConcepts = new Set();
  for (const ft of fieldTokens) {
    for (const c of getConceptsForToken(ft)) {
      fieldConcepts.add(c);
    }
  }

  let score = 0;
  const matchedTokens = [];

  for (const qt of queryTokens) {
    let bestMatch = null;
    for (const ft of fieldTokens) {
      const matchKind = tokensMatchFuzzy(qt, ft);
      if (matchKind === 'exact') {
        bestMatch = 'exact';
        break;
      }
      if (matchKind === 'prefix' && bestMatch !== 'exact') {
        bestMatch = 'prefix';
      } else if (matchKind === 'fuzzy' && !bestMatch) {
        bestMatch = 'fuzzy';
      }
    }

    if (bestMatch === 'exact') {
      score += weight;
      matchedTokens.push(qt);
    } else if (bestMatch === 'prefix') {
      score += weight * 0.72;
      matchedTokens.push(qt);
    } else if (bestMatch === 'fuzzy') {
      score += weight * 0.6;
      matchedTokens.push(qt);
    } else {
      // Concept-level match (e.g. parchi <-> prescription, goda <-> knee)
      const qConcepts = getConceptsForToken(qt);
      if (qConcepts.some((c) => fieldConcepts.has(c))) {
        score += weight * 0.85;
        matchedTokens.push(qt);
      }
    }
  }

  // Bonus when multiple concepts in the query align with the field
  let conceptOverlap = 0;
  for (const qc of queryConcepts) {
    if (fieldConcepts.has(qc)) conceptOverlap++;
  }
  if (conceptOverlap >= 2) {
    score += conceptOverlap * (weight * 0.25);
  }

  return { score, matchedTokens };
}

export function scoreDocumentMetadata(query, rawRecord, folderNameLookup) {
  const doc = sanitizeMetadataRecord(rawRecord, folderNameLookup);
  const normalizedQuery = normalizeText(query);
  const queryTokens = tokenize(query, { removeStopwords: true });
  if (queryTokens.length === 0) {
    return { doc, score: 0, matchedFields: [], coverage: 0 };
  }

  const { concepts: queryConcepts } = expandTokensWithVocabulary(queryTokens);

  const filenameBase = (doc.filename || '').replace(/\.[^.]+$/, '');
  const tagsText = Array.isArray(doc.tags) ? doc.tags.join(' ') : String(doc.tags || '');

  const fields = [
    { name: 'description', text: doc.description || '', weight: 28 },
    { name: 'tags', text: tagsText, weight: 22 },
    { name: 'filename', text: filenameBase, weight: 18 },
    { name: 'category', text: doc.category || '', weight: 14 },
    { name: 'folder', text: doc.folderName || '', weight: 12 },
  ];

  let totalScore = 0;
  const matchedFields = [];
  const coveredQueryTokens = new Set();

  for (const field of fields) {
    const res = scoreFieldTokens(queryTokens, queryConcepts, field.text, field.weight);
    if (res.score > 0) {
      totalScore += res.score;
      matchedFields.push(field.name);
      for (const tok of res.matchedTokens) coveredQueryTokens.add(tok);
    }
  }

  // Exact substring phrase match bonus in description or filename
  const normDesc = normalizeText(doc.description || '');
  const meaningfulPhrase = queryTokens.join(' ');
  if (meaningfulPhrase.length >= 4 && normDesc.includes(meaningfulPhrase)) {
    totalScore += 24;
  } else if (normalizedQuery.length >= 4 && normDesc.includes(normalizedQuery)) {
    totalScore += 28;
  }

  const coverage = coveredQueryTokens.size / queryTokens.length;
  // Reward records that satisfy all meaningful tokens in the query
  totalScore += coverage * 20;

  return {
    doc,
    score: Math.round(totalScore * 10) / 10,
    matchedFields,
    coverage,
  };
}

/**
 * Runs deterministic metadata retrieval and ambiguity comparison.
 */
export function searchMetadataDocuments(query, records, options = {}) {
  const {
    folderNameLookup = null,
    minScore = DEO_CONFIG.SEARCH.MIN_SCORE,
    ambiguityRatio = DEO_CONFIG.SEARCH.AMBIGUITY_RATIO,
    ambiguityMargin = DEO_CONFIG.SEARCH.AMBIGUITY_MARGIN,
    maxCandidates = DEO_CONFIG.SEARCH.MAX_CANDIDATES,
  } = options;

  const trimmed = String(query || '').trim();
  if (!trimmed) {
    return {
      status: 'empty_query',
      originalQuery: '',
      normalizedQuery: '',
      queryTokens: [],
      primary: null,
      alternatives: [],
      candidates: [],
      message: 'Please speak or type what file you are looking for.',
    };
  }

  const normalizedQuery = normalizeText(trimmed);
  const queryTokens = tokenize(trimmed, { removeStopwords: true });

  const scored = records
    .map((record) => scoreDocumentMetadata(trimmed, record, folderNameLookup))
    .filter((item) => item.score >= minScore)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.doc.uploadDate) - new Date(a.doc.uploadDate);
    });

  if (scored.length === 0) {
    return {
      status: 'no_results',
      originalQuery: trimmed,
      normalizedQuery,
      queryTokens,
      primary: null,
      alternatives: [],
      candidates: [],
      message: 'No matching document was found. Try editing your words or check My files.',
    };
  }

  const topCandidates = scored.slice(0, maxCandidates);
  const first = topCandidates[0];
  const second = topCandidates[1] || null;

  const isAmbiguous = Boolean(
    second &&
    (second.score >= first.score * ambiguityRatio || (first.score - second.score) < ambiguityMargin)
  );

  if (isAmbiguous) {
    return {
      status: 'ambiguous',
      originalQuery: trimmed,
      normalizedQuery,
      queryTokens,
      primary: null,
      alternatives: [],
      candidates: topCandidates,
      message: 'I found a few documents that could match. Which one did you mean?',
    };
  }

  return {
    status: 'confident',
    originalQuery: trimmed,
    normalizedQuery,
    queryTokens,
    primary: first,
    alternatives: topCandidates.slice(1),
    candidates: topCandidates,
    message: 'Your file was found.',
  };
}
