import assert from 'node:assert/strict';
import { normalizeText, tokenize, editDistance } from '../js/search/normalize.js';
import { expandTokensWithVocabulary } from '../js/search/vocabulary.js';

export function runNormalizationTests() {
  // Whitespace, punctuation, and phonetic normalization
  assert.equal(
    normalizeText('  Mhara   doctor ri parchee, de do sa!!  '),
    'mhara doctor ri parchi de do sa'
  );
  assert.equal(normalizeText('Aadhar Card?'), 'aadhaar card');
  assert.equal(normalizeText('Maare ghoda ri parcha'), 'maare goda ri parchi');

  // Stopword removal retains meaningful intent words
  assert.deepEqual(
    tokenize('Mhara doctor ri parchi de do sa.'),
    ['doctor', 'parchi']
  );
  assert.deepEqual(
    tokenize('Maare goda ri parchi nikaal do sahab.'),
    ['goda', 'parchi']
  );
  assert.deepEqual(
    tokenize('Give me my Aadhaar card.'),
    ['aadhaar', 'card']
  );
  assert.deepEqual(
    tokenize('मेरा आधार कार्ड निकाल दो'),
    ['आधार', 'कार्ड']
  );

  // Vocabulary concept expansion
  const expanded = expandTokensWithVocabulary(['goda', 'parchi']);
  assert.ok(expanded.concepts.includes('knee'));
  assert.ok(expanded.concepts.includes('prescription'));
  assert.ok(expanded.expandedTokens.includes('prescription'));
  assert.ok(expanded.expandedTokens.includes('knee'));

  // Edit distance for speech-recognition typos
  assert.equal(editDistance('aadhaar', 'aadhar'), 1);
  assert.equal(editDistance('parchi', 'parchi'), 0);

  return { passed: 5, suite: 'normalizationTests' };
}
