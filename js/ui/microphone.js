import { VOICE_STATES } from '../voice/voiceState.js';

/**
 * Binds the central circular microphone button, waveform animation, and status label to VoiceStateStore.
 */
export function bindMicrophoneUI({ micBtn, waveformEl, statusEl, voiceStore }) {
  return voiceStore.subscribe(({ state, statusMessage }) => {
    const isListening = state === VOICE_STATES.LISTENING;
    micBtn.classList.toggle('is-listening', isListening);
    micBtn.setAttribute('aria-pressed', String(isListening));
    micBtn.setAttribute(
      'aria-label',
      isListening ? 'Listening. Tap to stop.' : 'Tap to ask for a file by voice'
    );
    waveformEl.classList.toggle('is-active', isListening);
    statusEl.textContent = statusMessage;
  });
}
