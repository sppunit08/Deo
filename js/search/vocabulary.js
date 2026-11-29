import { normalizeText } from './normalize.js';

/**
 * Concept dictionary linking English, Hindi, Hinglish, and Marwadi-style romanized terms.
 * Used purely on user-provided metadata and search queries — never document contents.
 */
export const CONCEPT_GROUPS = {
  prescription: [
    'parchi', 'parchee', 'parcha', 'prescription', 'rx', 'slip',
    'dawai', 'dawa', 'medicine', 'tablet', 'पर्ची', 'प्रिस्क्रिप्शन', 'दवाई', 'दवा',
  ],
  doctor: [
    'doctor', 'daktar', 'clinic', 'hospital', 'physician', 'specialist',
    'डॉक्टर', 'अस्पताल', 'क्लिनिक',
  ],
  knee: [
    'goda', 'gode', 'ghutne', 'ghutna', 'knee', 'orthopedic', 'ortho', 'joint',
    'गोडा', 'गोडे', 'घुटना', 'घुटने',
  ],
  eye: [
    'aankh', 'ankh', 'eye', 'eyes', 'vision', 'glasses', 'optometry', 'आंख', 'आँख',
  ],
  aadhaar: [
    'aadhaar', 'aadhar', 'adhar', 'uid', 'uidai', 'आधार',
  ],
  pan: [
    'pan', 'pancard', 'पैन',
  ],
  passport: [
    'passport', 'पासपोर्ट',
  ],
  driving_license: [
    'license', 'licence', 'dl', 'driving', 'लाइसेंस',
  ],
  voter: [
    'voter', 'epic', 'election', 'मतदाता',
  ],
  identity: [
    'identity', 'पहचान',
  ],
  report: [
    'report', 'test', 'lab', 'blood', 'sugar', 'xray', 'scan', 'mri',
    'ultrasound', 'ecg', 'जांच', 'रिपोर्ट', 'खून',
  ],
  notes: [
    'note', 'notes', 'college', 'study', 'lecture', 'class', 'syllabus',
    'exam', 'semester', 'notebook', 'नोट्स', 'कॉलेज', 'पढ़ाई',
  ],
  bill: [
    'bill', 'receipt', 'invoice', 'electricity', 'bijli', 'water', 'paani',
    'gas', 'rent', 'kiraya', 'recharge', 'बिल', 'रसीद', 'बिजली',
  ],
  bank: [
    'bank', 'passbook', 'cheque', 'statement', 'account', 'insurance', 'policy',
    'बैंक', 'खाता', 'बीमा',
  ],
};

const TOKEN_TO_CONCEPTS = new Map();

for (const [concept, terms] of Object.entries(CONCEPT_GROUPS)) {
  for (const rawTerm of terms) {
    const term = normalizeText(rawTerm);
    if (!term) continue;
    if (!TOKEN_TO_CONCEPTS.has(term)) {
      TOKEN_TO_CONCEPTS.set(term, new Set());
    }
    TOKEN_TO_CONCEPTS.get(term).add(concept);
  }
}

/**
 * Returns canonical concept IDs associated with a normalized token.
 */
export function getConceptsForToken(token) {
  const normalized = normalizeText(token);
  if (!normalized) return [];
  const concepts = TOKEN_TO_CONCEPTS.get(normalized);
  return concepts ? Array.from(concepts) : [];
}

/**
 * Returns expanded synonym tokens for a set of query tokens.
 */
export function expandTokensWithVocabulary(tokens) {
  const concepts = new Set();
  const expanded = new Set(tokens);

  for (const token of tokens) {
    for (const concept of getConceptsForToken(token)) {
      concepts.add(concept);
      for (const synonym of CONCEPT_GROUPS[concept]) {
        const norm = normalizeText(synonym);
        if (norm) expanded.add(norm);
      }
    }
  }

  return {
    concepts: Array.from(concepts),
    expandedTokens: Array.from(expanded),
  };
}
