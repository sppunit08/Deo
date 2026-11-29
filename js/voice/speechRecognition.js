/**
 * Browser-native Web Speech API wrapper.
 * Supports English, Hindi, and Hinglish where supported by the browser.
 * Does not claim native Marwadi speech recognition; always preserves editable transcripts.
 */
export class SpeechRecognitionController {
  constructor() {
    this.recognition = null;
    this.isListening = false;
  }

  isSupported() {
    return typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop errors when recognition already ended.
      }
    }
    this.isListening = false;
  }

  start({ lang = 'en-IN', onStart, onInterim, onFinal, onError, onEnd }) {
    if (!this.isSupported()) {
      onError?.({
        code: 'unsupported',
        message: 'Voice input is not supported in this browser. Type your request below.',
      });
      return;
    }

    this.stop();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    this.recognition = recognition;
    let finalTranscript = '';
    let latestInterim = '';
    let hadError = false;

    recognition.onstart = () => {
      this.isListening = true;
      onStart?.();
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript || '';
        if (result.isFinal) {
          finalText += `${piece} `;
        } else {
          interim += `${piece} `;
        }
      }
      finalTranscript = finalText.trim();
      latestInterim = interim.trim();
      const combined = `${finalTranscript} ${latestInterim}`.trim();
      if (combined) {
        onInterim?.(combined);
      }
    };

    recognition.onerror = (event) => {
      hadError = true;
      this.isListening = false;
      onError?.({
        code: event.error || 'unknown',
        message: mapRecognitionError(event.error),
      });
    };

    recognition.onend = () => {
      this.isListening = false;
      const chosenTranscript = (finalTranscript || latestInterim).trim();
      if (!hadError) {
        if (chosenTranscript) {
          onFinal?.(chosenTranscript);
        } else {
          onError?.({
            code: 'empty',
            message: 'I did not catch any words. Tap the mic to try again or type below.',
          });
        }
      }
      onEnd?.();
    };

    try {
      recognition.start();
    } catch {
      this.isListening = false;
      onError?.({
        code: 'start-failed',
        message: 'Could not start the microphone. Please check permissions or type below.',
      });
    }
  }
}

export function mapRecognitionError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Allow mic access in your browser or type below.';
    case 'no-speech':
      return 'No speech was heard. Tap the microphone and speak clearly, or type below.';
    case 'audio-capture':
      return 'No microphone was found on this device. You can type your search below.';
    case 'network':
      return 'Browser speech service needs a connection. You can still search by typing below.';
    case 'aborted':
      return 'Listening stopped. Tap the microphone to try again or edit the text below.';
    default:
      return 'Voice recognition had trouble hearing that. Please try again or type below.';
  }
}
