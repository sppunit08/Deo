/**
 * Original file actions: preview/open, download, and Web Share API with download fallback.
 */
export class FileActions {
  constructor(documentManager) {
    this.documentManager = documentManager;
    this.activePreviewUrl = null;
  }

  revokePreviewUrl() {
    if (this.activePreviewUrl) {
      URL.revokeObjectURL(this.activePreviewUrl);
      this.activePreviewUrl = null;
    }
  }

  async openInPreview(doc, containerEl) {
    this.revokePreviewUrl();
    const blob = await this.documentManager.getBlob(doc.id);
    if (!blob) {
      throw new Error('The file data could not be found in local storage.');
    }

    const objectUrl = URL.createObjectURL(blob);
    this.activePreviewUrl = objectUrl;
    containerEl.innerHTML = '';

    const mime = (doc.fileType || blob.type || '').toLowerCase();
    if (mime.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = objectUrl;
      img.alt = doc.description || doc.filename;
      containerEl.appendChild(img);
      return;
    }

    if (mime === 'application/pdf') {
      const frame = document.createElement('iframe');
      frame.src = objectUrl;
      frame.title = doc.filename;
      containerEl.appendChild(frame);
      return;
    }

    if (mime.startsWith('text/')) {
      const text = await blob.text();
      const pre = document.createElement('pre');
      pre.style.whiteSpace = 'pre-wrap';
      pre.style.padding = '1rem';
      pre.style.background = '#f7f3ec';
      pre.style.borderRadius = '8px';
      pre.textContent = text;
      containerEl.appendChild(pre);
      return;
    }

    const fallbackBox = document.createElement('div');
    fallbackBox.className = 'empty-state';
    const msg = document.createElement('p');
    msg.textContent = `Preview is not available for "${doc.filename}" inside this window. Use Download or open in a new tab.`;
    const openTabLink = document.createElement('a');
    openTabLink.href = objectUrl;
    openTabLink.target = '_blank';
    openTabLink.rel = 'noopener noreferrer';
    openTabLink.className = 'btn btn-secondary';
    openTabLink.textContent = 'Open original file';
    fallbackBox.append(msg, openTabLink);
    containerEl.appendChild(fallbackBox);
  }

  async downloadFile(doc) {
    const blob = await this.documentManager.getBlob(doc.id);
    if (!blob) {
      throw new Error('The file data could not be found in local storage.');
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.filename || 'document';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async shareFile(doc) {
    const blob = await this.documentManager.getBlob(doc.id);
    if (!blob) {
      throw new Error('The file data could not be found in local storage.');
    }

    const file = new File([blob], doc.filename || 'document', {
      type: doc.fileType || blob.type || 'application/octet-stream',
    });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          title: doc.filename,
          text: doc.description,
          files: [file],
        });
        return { method: 'web-share' };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { method: 'cancelled' };
        }
      }
    }

    // Fallback: download original file so user can share manually
    await this.downloadFile(doc);
    return { method: 'download-fallback' };
  }
}
