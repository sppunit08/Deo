/**
 * Accessible toast/status notifications in the main workspace region.
 */
export class NotificationCenter {
  constructor(regionEl) {
    this.regionEl = regionEl;
  }

  show(message, tone = 'info', durationMs = 4500) {
    if (!this.regionEl || !message) return;

    const toast = document.createElement('div');
    toast.className = `toast is-${tone}`;
    toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-ghost btn-sm';
    closeBtn.textContent = 'Dismiss';
    closeBtn.addEventListener('click', () => toast.remove());

    toast.append(textSpan, closeBtn);
    this.regionEl.prepend(toast);

    if (durationMs > 0) {
      setTimeout(() => {
        if (toast.isConnected) toast.remove();
      }, durationMs);
    }
  }
}
