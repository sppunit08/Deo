/**
 * Query and metadata text normalization for Deo.
 * Supports English, Hindi (Devanagari & Romanized), Hinglish, and Marwadi-style romanized expressions.
 */

export const STOPWORDS = new Set([
  // English fillers
  'a', 'an', 'the', 'my', 'me', 'i', 'please', 'give', 'show', 'find', 'get',
  'open', 'search', 'for', 'of', 'to', 'in', 'on', 'from', 'where', 'is', 'are',
  'file', 'document', 'doc', 'paper', 'that', 'this', 'one',
  // Hindi / Hinglish / Marwadi-style conversational fillers & postpositions
  'mera', 'meri', 'mere', 'mhara', 'mhari', 'mhare', 'maara', 'maari', 'maare',
  'mara', 'mari', 'mare', 'hamara', 'apna',
  'ri', 're', 'ra', 'ro', 'ki', 'ka', 'ke', 'ko', 'se', 'mein', 'me', 'par', 'pe',
  'de', 'do', 'dedo', 'dejo', 'dijie', 'dijiye', 'nikal', 'nikaal', 'nikalo',
  'lao', 'laao', 'dikhao', 'dikha', 'batao', 'chahiye', 'wala', 'wali', 'wale',
  'sa', 'saa', 'sahab', 'saheb', 'ji', 'bhai', 'beta', 'please',
  // Devanagari fillers
  'मेरा', 'मेरी', 'मेरे', 'म्हारा', 'म्हारी', 'म्हारे', 'की', 'का', 'के', 'को',
  'दे', 'दो', 'निकाल', 'दिखाओ', 'लाओ', 'सा', 'साहब', 'जी', 'फाइल', 'कागज',
]);

const PHONETIC_REPLACEMENTS = [
  [/\baadhar\b/g, 'aadhaar'],
  [/\badhar\b/g, 'aadhaar'],
  [/\baadha?r\b/g, 'aadhaar'],
  [/\bparchee\b/g, 'parchi'],
  [/\bparcha\b/g, 'parchi'],
  [/\bpurchi\b/g, 'parchi'],
  [/\bghoda\b/g, 'goda'],
  [/\bgode\b/g, 'goda'],
  [/\bghutna\b/g, 'ghutne'],
  [/\bnikaal\b/g, 'nikal'],
  [/\bdaktar\b/g, 'doctor'],
  [/\bdr\b/g, 'doctor'],
  [/\bprescriptions\b/g, 'prescription'],
  [/\bnotes\b/g, 'note'],
  [/\bbills\b/g, 'bill'],
  [/\breports\b/g, 'report'],
  [/\bmedicines\b/g, 'medicine'],
  [/\btablets\b/g, 'tablet'],
];

/**
 * Normalizes raw text while preserving letters across Latin and Devanagari scripts.
 */
export function normalizeText(input) {
  if (typeof input !== 'string') return '';
  let text = input.normalize('NFC').toLowerCase();

  // Replace punctuation and separators with spaces while retaining Unicode letters, combining marks (matras), & digits
  text = text.replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ');
  text = text.replace(/\s+/g, ' ').trim();

  for (const [pattern, replacement] of PHONETIC_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }

  return text;
}

/**
 * Splits normalized text into tokens and optionally removes conversational stopwords.
 */
export function tokenize(input, { removeStopwords = true } = {}) {
  const normalized = normalizeText(input);
  if (!normalized) return [];

  const tokens = normalized.split(' ').filter(Boolean);
  if (!removeStopwords) return tokens;

  const meaningful = tokens.filter((token) => !STOPWORDS.has(token));
  // If every word was a stopword, keep original tokens so the search can still attempt matching
  return meaningful.length > 0 ? meaningful : tokens;
}

/**
 * Computes Levenshtein edit distance for short typo recovery in voice transcripts.
 */
export function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}
