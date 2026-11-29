import assert from 'node:assert/strict';
import { SpeechRecognitionController, mapRecognitionError } from '../js/voice/speechRecognition.js';
import { SpeechSynthesisController } from '../js/voice/speechSynthesis.js';
import { VoiceStateStore, VOICE_STATES } from '../js/voice/voiceState.js';

export function runVoiceFallbackTests() {
  let passed = 0;

  // 1. Unsupported browser fallback (no window.SpeechRecognition / webkitSpeechRecognition)
  const rec = new SpeechRecognitionController();
  assert.equal(rec.isSupported(), false, 'Should detect unsupported SpeechRecognition in non-browser/missing API env');

  let capturedError = null;
  rec.start({
    onError: (err) => {
      capturedError = err;
    },
  });
  assert.equal(capturedError?.code, 'unsupported');
  assert.match(capturedError?.message || '', /not supported/i);
  passed++;

  // 2. Permission denied, no-speech, audio-capture, network, and aborted error messages
  assert.match(mapRecognitionError('not-allowed'), /permission was denied/i);
  assert.match(mapRecognitionError('service-not-allowed'), /permission was denied/i);
  assert.match(mapRecognitionError('no-speech'), /No speech was heard/i);
  assert.match(mapRecognitionError('audio-capture'), /No microphone was found/i);
  assert.match(mapRecognitionError('network'), /type below|typing below/i);
  assert.match(mapRecognitionError('aborted'), /Listening stopped/i);
  passed++;

  // 3. SpeechSynthesis graceful fallback when unavailable
  const synth = new SpeechSynthesisController();
  assert.equal(synth.isSupported(), false);
  assert.doesNotThrow(() => synth.speak('Your file was found.', { enabled: true }));
  assert.doesNotThrow(() => synth.stop());
  passed++;

  // 4. VoiceStateStore transitions
  const store = new VoiceStateStore();
  assert.equal(store.getSnapshot().state, VOICE_STATES.IDLE);
  store.setState(VOICE_STATES.LISTENING, 'Listening...');
  assert.equal(store.getSnapshot().state, VOICE_STATES.LISTENING);
  store.setState(VOICE_STATES.ERROR, 'Permission denied');
  assert.equal(store.getSnapshot().state, VOICE_STATES.ERROR);
  passed++;

  return { passed, suite: 'voiceFallbackTests' };
}
