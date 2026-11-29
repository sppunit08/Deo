import assert from 'node:assert/strict';
import { searchMetadataDocuments } from '../js/search/searchEngine.js';
import { SAMPLE_DOCUMENTS, LANGUAGE_QUERY_TEST_CASES } from './testCases.js';

export function runSearchTests() {
  let passed = 0;

  // 1. Run all 24 multilingual & ambiguity test queries
  for (const tc of LANGUAGE_QUERY_TEST_CASES) {
    const res = searchMetadataDocuments(tc.query, SAMPLE_DOCUMENTS);
    assert.equal(
      res.status,
      tc.expectedStatus,
      `Query "${tc.query}" (${tc.lang}) expected status ${tc.expectedStatus}, got ${res.status}`
    );
    if (tc.expectedId) {
      assert.equal(
        res.primary?.doc?.id,
        tc.expectedId,
        `Query "${tc.query}" expected primary ${tc.expectedId}, got ${res.primary?.doc?.id}`
      );
    }
    if (tc.expectedStatus === 'ambiguous') {
      assert.equal(res.primary, null, 'Ambiguous query must not pick a primary auto-open document');
      assert.ok(res.candidates.length >= 2, 'Ambiguous query must show >= 2 candidates');
    }
    passed++;
  }

  // 2. Empty query handling
  const emptyRes = searchMetadataDocuments('   ', SAMPLE_DOCUMENTS);
  assert.equal(emptyRes.status, 'empty_query');
  passed++;

  // 3. Filename & category matching
  const filenameRes = searchMetadataDocuments('jvvnl', SAMPLE_DOCUMENTS);
  assert.equal(filenameRes.status, 'confident');
  assert.equal(filenameRes.primary.doc.id, 'doc-electricity-bill');
  passed++;

  // 4. Corrected transcript recovery (simulating user fixing misheard "ghoda" -> "goda")
  const typoRes = searchMetadataDocuments('maare ghoda ri parchi', SAMPLE_DOCUMENTS);
  assert.equal(typoRes.status, 'confident');
  assert.equal(typoRes.primary.doc.id, 'doc-knee-rx');
  passed++;

  // 5. Unrelated document type must not falsely match existing cards
  const passportRes = searchMetadataDocuments('Show my passport', SAMPLE_DOCUMENTS);
  assert.equal(passportRes.status, 'no_results', 'Passport query should not falsely match Aadhaar/PAN cards');
  passed++;

  // 6. Privacy guarantee: search engine ignores any accidental non-metadata properties
  const docsWithSecretContent = SAMPLE_DOCUMENTS.map((d) => ({
    ...d,
    secretContent: 'XYZZY_PRIVATE_BODY_TEXT_9999',
    blob: Buffer.from('XYZZY_PRIVATE_BODY_TEXT_9999'),
  }));
  const privacyRes = searchMetadataDocuments('XYZZY_PRIVATE_BODY_TEXT_9999', docsWithSecretContent);
  assert.equal(privacyRes.status, 'no_results', 'Search engine must NEVER inspect non-metadata fields or blobs');
  passed++;

  return { passed, suite: 'searchTests' };
}
