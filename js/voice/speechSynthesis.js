/**
 * Browser-native SpeechSynthesis wrapper for calm spoken confirmations.
 * Falls back silently when unavailable or disabled by the user.
 */
export class SpeechSynthesisController {
  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  stop() {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel failures.
    }
  }

  speak(text, { enabled = true, lang = 'en-IN' } = {}) {
    if (!enabled || !text || !this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.96;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis is purely supportive and never blocks core flows.
    }
  }
}
