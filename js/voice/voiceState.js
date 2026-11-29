/**
 * Simple observable state container for voice recognition UI state.
 */
export const VOICE_STATES = Object.freeze({
  IDLE: 'idle',
  LISTENING: 'listening',
  PROCESSING: 'processing',
  ERROR: 'error',
  UNSUPPORTED: 'unsupported',
});

export class VoiceStateStore {
  constructor() {
    this.state = VOICE_STATES.IDLE;
    this.statusMessage = 'Tap the microphone and ask naturally — or type below.';
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  setState(state, statusMessage) {
    this.state = state;
    if (typeof statusMessage === 'string') {
      this.statusMessage = statusMessage;
    }
    const snapshot = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  getSnapshot() {
    return {
      state: this.state,
      statusMessage: this.statusMessage,
    };
  }
}
