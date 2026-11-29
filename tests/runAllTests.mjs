import { runNormalizationTests } from './normalizationTests.js';
import { runSearchTests } from './searchTests.js';
import { runVoiceFallbackTests } from './voiceFallbackTests.js';

const results = [
  runNormalizationTests(),
  runSearchTests(),
  runVoiceFallbackTests(),
];

let total = 0;
for (const r of results) {
  console.log(`PASS ${r.suite}: ${r.passed} assertions`);
  total += r.passed;
}
console.log(`ALL PASSED: ${total} checks across ${results.length} suites.`);
