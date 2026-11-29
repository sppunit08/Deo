import { DEO_CONFIG } from './config.js';
import { DocumentRepository } from './storage/documentRepository.js';
import { FolderManager } from './folders/folderManager.js';
import { DocumentManager } from './documents/documentManager.js';
import { FileActions } from './documents/fileActions.js';
import { searchMetadataDocuments } from './search/searchEngine.js';
import { VoiceStateStore, VOICE_STATES } from './voice/voiceState.js';
import { SpeechRecognitionController } from './voice/speechRecognition.js';
import { SpeechSynthesisController } from './voice/speechSynthesis.js';
import { OrganizationAdapter } from './ai/organizationAdapter.js';
import { NotificationCenter } from './ui/notifications.js';
import { bindMicrophoneUI } from './ui/microphone.js';
import { renderSearchResults } from './ui/results.js';
import {
  renderQuickAccess,
  renderHomeFolders,
  renderLibrary,
  populateSelectOptions,
} from './ui/renderer.js';

/**
 * Deo main browser application controller.
 */
class DeoApp {
  constructor() {
    this.repository = new DocumentRepository();
    this.folderManager = new FolderManager();
    this.documentManager = new DocumentManager(this.repository, this.folderManager);
    this.fileActions = new FileActions(this.documentManager);
    this.voiceStore = new VoiceStateStore();
    this.speechRec = new SpeechRecognitionController();
    this.speechSynth = new SpeechSynthesisController();
    this.orgAdapter = new OrganizationAdapter();

    this.preferences = this.loadPreferences();
    this.documents = [];
    this.folders = [];
    this.pendingUploadFile = null;
    this.pendingDeleteDoc = null;
    this.activePreviewDoc = null;
    this.libraryFolderId = 'all';
    this.libraryCategory = 'all';
    this.libraryFilterText = '';
    this.activeVoiceTarget = null; // 'search' | 'upload-description'
  }

  loadPreferences() {
    try {
      const raw = localStorage.getItem(DEO_CONFIG.STORAGE_KEYS.PREFERENCES);
      if (raw) {
        return { ...DEO_CONFIG.DEFAULT_PREFERENCES, ...JSON.parse(raw) };
      }
    } catch {
      // Fall back to defaults.
    }
    return { ...DEO_CONFIG.DEFAULT_PREFERENCES };
  }

  savePreferences() {
    try {
      localStorage.setItem(DEO_CONFIG.STORAGE_KEYS.PREFERENCES, JSON.stringify(this.preferences));
    } catch {
      // Ignore LocalStorage errors.
    }
  }

  async init() {
    this.cacheDom();
    this.notifications = new NotificationCenter(this.dom.notificationRegion);
    this.applyPreferencesToUI();
    this.runTypedLogoAnimation();
    this.bindEvents();
    bindMicrophoneUI({
      micBtn: this.dom.mainMicBtn,
      waveformEl: this.dom.waveform,
      statusEl: this.dom.voiceStatusText,
      voiceStore: this.voiceStore,
    });

    if (!this.speechRec.isSupported()) {
      this.voiceStore.setState(
        VOICE_STATES.UNSUPPORTED,
        'Voice input is unavailable in this browser. Type your request below — Chrome or Edge supports voice.'
      );
    }

    await this.refreshData();
    this.updateAiModeBadge();
  }

  cacheDom() {
    this.dom = {
      notificationRegion: document.getElementById('notification-region'),
      navButtons: Array.from(document.querySelectorAll('[data-nav]')),
      views: {
        home: document.getElementById('view-home'),
        'how-it-works': document.getElementById('view-how-it-works'),
        'my-files': document.getElementById('view-my-files'),
      },
      navFileCount: document.getElementById('nav-file-count'),
      typedLogo: document.getElementById('typed-logo'),
      speechLangSelect: document.getElementById('speech-lang-select'),
      toggleVoiceReply: document.getElementById('toggle-voice-reply'),
      toggleLargeText: document.getElementById('toggle-large-text'),
      mainMicBtn: document.getElementById('main-mic-btn'),
      waveform: document.getElementById('waveform'),
      voiceStatusText: document.getElementById('voice-status-text'),
      searchForm: document.getElementById('search-form'),
      searchInput: document.getElementById('search-transcript-input'),
      searchClearBtn: document.getElementById('search-clear-btn'),
      quickPrompts: Array.from(document.querySelectorAll('.prompt-chip')),
      homeUploadBtn: document.getElementById('home-upload-btn'),
      libraryUploadBtn: document.getElementById('library-upload-btn'),
      fileInput: document.getElementById('file-upload-input'),
      resultsSection: document.getElementById('results-section'),
      resultsHeading: document.getElementById('results-heading'),
      resultsContainer: document.getElementById('results-container'),
      resetResultsBtn: document.getElementById('reset-results-btn'),
      quickAccessList: document.getElementById('quick-access-list'),
      homeFoldersList: document.getElementById('home-folders-list'),
      homeNewFolderBtn: document.getElementById('home-new-folder-btn'),
      libraryNewFolderBtn: document.getElementById('library-new-folder-btn'),
      libraryDemoBtn: document.getElementById('library-demo-btn'),
      libraryFilterInput: document.getElementById('library-filter-input'),
      libraryFolderSelect: document.getElementById('library-folder-select'),
      libraryCategorySelect: document.getElementById('library-category-select'),
      libraryFoldersBar: document.getElementById('library-folders-bar'),
      libraryStats: document.getElementById('library-stats'),
      libraryList: document.getElementById('library-list'),
      aiModeBadge: document.getElementById('ai-mode-badge'),
      // Upload modal
      uploadModal: document.getElementById('upload-modal'),
      uploadForm: document.getElementById('upload-form'),
      uploadFileSummary: document.getElementById('upload-file-summary'),
      uploadMicBtn: document.getElementById('upload-mic-btn'),
      uploadDescription: document.getElementById('upload-description'),
      uploadVoiceHint: document.getElementById('upload-voice-hint'),
      uploadCategory: document.getElementById('upload-category'),
      uploadFolder: document.getElementById('upload-folder'),
      uploadTags: document.getElementById('upload-tags'),
      suggestOrgBtn: document.getElementById('suggest-org-btn'),
      suggestionStatusText: document.getElementById('suggestion-status-text'),
      suggestionPreview: document.getElementById('suggestion-preview'),
      // Edit modal
      editModal: document.getElementById('edit-modal'),
      editForm: document.getElementById('edit-form'),
      editDocId: document.getElementById('edit-doc-id'),
      editFileSummary: document.getElementById('edit-file-summary'),
      editDescription: document.getElementById('edit-description'),
      editCategory: document.getElementById('edit-category'),
      editFolder: document.getElementById('edit-folder'),
      editTags: document.getElementById('edit-tags'),
      // Folder modal
      folderModal: document.getElementById('folder-modal'),
      folderForm: document.getElementById('folder-form'),
      newFolderName: document.getElementById('new-folder-name'),
      // Preview modal
      previewModal: document.getElementById('preview-modal'),
      previewTitle: document.getElementById('preview-modal-title'),
      previewBody: document.getElementById('preview-modal-body'),
      previewDownloadBtn: document.getElementById('preview-download-btn'),
      previewShareBtn: document.getElementById('preview-share-btn'),
      // Delete modal
      deleteModal: document.getElementById('delete-modal'),
      deleteModalText: document.getElementById('delete-modal-text'),
      confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    };
  }

  runTypedLogoAnimation() {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.dom.typedLogo.textContent = 'DEO';
      return;
    }
    const frames = ['D', 'DE', 'DEO'];
    let idx = 0;
    this.dom.typedLogo.textContent = '';
    const timer = setInterval(() => {
      this.dom.typedLogo.textContent = frames[idx];
      idx++;
      if (idx >= frames.length) clearInterval(timer);
    }, 180);
  }

  applyPreferencesToUI() {
    this.dom.speechLangSelect.value = this.preferences.speechLang;
    this.dom.toggleVoiceReply.classList.toggle('is-on', this.preferences.voiceReplyEnabled);
    this.dom.toggleVoiceReply.setAttribute('aria-pressed', String(this.preferences.voiceReplyEnabled));
    this.dom.toggleVoiceReply.textContent = `Voice replies: ${this.preferences.voiceReplyEnabled ? 'On' : 'Off'}`;

    document.body.classList.toggle('is-large-text', Boolean(this.preferences.largeText));
    this.dom.toggleLargeText.classList.toggle('is-on', Boolean(this.preferences.largeText));
    this.dom.toggleLargeText.setAttribute('aria-pressed', String(Boolean(this.preferences.largeText)));
    this.dom.toggleLargeText.textContent = `Large text: ${this.preferences.largeText ? 'On' : 'Off'}`;
  }

  async updateAiModeBadge() {
    const status = await this.orgAdapter.checkRemoteAvailability();
    if (status && status.available) {
      this.dom.aiModeBadge.textContent = 'Manual + Smart suggestions';
    } else {
      this.dom.aiModeBadge.textContent = 'Local private mode';
    }
  }

  bindEvents() {
    // Navigation
    for (const btn of this.dom.navButtons) {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav');
        this.switchView(target);
      });
    }

    // Preferences
    this.dom.speechLangSelect.addEventListener('change', (e) => {
      this.preferences.speechLang = e.target.value;
      this.savePreferences();
    });

    this.dom.toggleVoiceReply.addEventListener('click', () => {
      this.preferences.voiceReplyEnabled = !this.preferences.voiceReplyEnabled;
      if (!this.preferences.voiceReplyEnabled) this.speechSynth.stop();
      this.savePreferences();
      this.applyPreferencesToUI();
    });

    this.dom.toggleLargeText.addEventListener('click', () => {
      this.preferences.largeText = !this.preferences.largeText;
      this.savePreferences();
      this.applyPreferencesToUI();
    });

    // Main Voice Search Microphone
    this.dom.mainMicBtn.addEventListener('click', () => this.toggleMainVoiceSearch());

    // Search Form & Editable Transcript
    this.dom.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.runSearch(this.dom.searchInput.value);
    });

    this.dom.searchInput.addEventListener('input', () => {
      this.dom.searchClearBtn.hidden = !this.dom.searchInput.value.trim();
    });

    this.dom.searchClearBtn.addEventListener('click', () => {
      this.dom.searchInput.value = '';
      this.dom.searchClearBtn.hidden = true;
      this.dom.resultsSection.hidden = true;
      this.dom.searchInput.focus();
    });

    this.dom.resetResultsBtn.addEventListener('click', () => {
      this.dom.resultsSection.hidden = true;
    });

    for (const chip of this.dom.quickPrompts) {
      chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-query') || '';
        this.dom.searchInput.value = q;
        this.dom.searchClearBtn.hidden = false;
        this.runSearch(q);
      });
    }

    // Upload Flow
    const triggerFilePicker = () => this.dom.fileInput.click();
    this.dom.homeUploadBtn.addEventListener('click', triggerFilePicker);
    this.dom.libraryUploadBtn.addEventListener('click', triggerFilePicker);

    this.dom.fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      this.openUploadModal(file);
      e.target.value = '';
    });

    this.dom.uploadMicBtn.addEventListener('click', () => this.startUploadDescriptionVoice());
    this.dom.suggestOrgBtn.addEventListener('click', () => this.handleSuggestOrganization());
    this.dom.uploadForm.addEventListener('submit', (e) => this.handleSaveNewDocument(e));

    // Edit Form
    this.dom.editForm.addEventListener('submit', (e) => this.handleSaveEditedDocument(e));

    // Folder Creation
    this.dom.homeNewFolderBtn.addEventListener('click', () => this.openModal(this.dom.folderModal));
    this.dom.libraryNewFolderBtn.addEventListener('click', () => this.openModal(this.dom.folderModal));
    this.dom.folderForm.addEventListener('submit', (e) => this.handleCreateFolder(e));

    // Demo Data
    this.dom.libraryDemoBtn.addEventListener('click', () => this.handleLoadDemoSamples());

    // Library Filters
    this.dom.libraryFilterInput.addEventListener('input', (e) => {
      this.libraryFilterText = e.target.value;
      this.renderAll();
    });

    this.dom.libraryFolderSelect.addEventListener('change', (e) => {
      this.libraryFolderId = e.target.value;
      this.renderAll();
    });

    this.dom.libraryCategorySelect.addEventListener('change', (e) => {
      this.libraryCategory = e.target.value;
      this.renderAll();
    });

    // Preview & Delete Modals
    this.dom.previewDownloadBtn.addEventListener('click', () => {
      if (this.activePreviewDoc) this.handleDocAction('download', this.activePreviewDoc);
    });
    this.dom.previewShareBtn.addEventListener('click', () => {
      if (this.activePreviewDoc) this.handleDocAction('share', this.activePreviewDoc);
    });
    this.dom.confirmDeleteBtn.addEventListener('click', () => this.confirmDeleteDocument());

    // Modal close buttons & Escape key
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close-modal');
        this.closeModal(document.getElementById(modalId));
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        [
          this.dom.uploadModal,
          this.dom.editModal,
          this.dom.folderModal,
          this.dom.previewModal,
          this.dom.deleteModal,
        ].forEach((m) => {
          if (m && !m.hidden) this.closeModal(m);
        });
      }
    });
  }

  switchView(viewName) {
    Object.entries(this.dom.views).forEach(([key, section]) => {
      section.hidden = key !== viewName;
      section.classList.toggle('is-active', key === viewName);
    });

    document.querySelectorAll('.main-nav .nav-btn').forEach((btn) => {
      const active = btn.getAttribute('data-nav') === viewName;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  async refreshData() {
    this.folders = this.folderManager.listFolders();
    try {
      this.documents = await this.documentManager.getAllDocuments();
    } catch (err) {
      this.documents = [];
      this.notifications.show(err.message || 'Could not load documents from local storage.', 'error');
    }
    this.populateAllSelects();
    this.renderAll();
  }

  populateAllSelects() {
    populateSelectOptions(this.dom.uploadCategory, DEO_CONFIG.CATEGORIES);
    populateSelectOptions(this.dom.editCategory, DEO_CONFIG.CATEGORIES);
    populateSelectOptions(this.dom.uploadFolder, this.folders);
    populateSelectOptions(this.dom.editFolder, this.folders);
    populateSelectOptions(this.dom.libraryFolderSelect, this.folders, {
      includeAll: true,
      allLabel: 'All folders',
    });
    populateSelectOptions(this.dom.libraryCategorySelect, DEO_CONFIG.CATEGORIES, {
      includeAll: true,
      allLabel: 'All categories',
    });
  }

  renderAll() {
    this.dom.navFileCount.textContent = String(this.documents.length);
    const onAction = (action, doc) => this.handleDocAction(action, doc);

    renderQuickAccess(this.dom.quickAccessList, this.documents, onAction);
    renderHomeFolders(this.dom.homeFoldersList, this.folders, this.documents, (folderId) => {
      this.libraryFolderId = folderId;
      this.dom.libraryFolderSelect.value = folderId;
      this.switchView('my-files');
      this.renderAll();
    });

    renderLibrary({
      listEl: this.dom.libraryList,
      statsEl: this.dom.libraryStats,
      foldersBarEl: this.dom.libraryFoldersBar,
      documents: this.documents,
      folders: this.folders,
      activeFolderId: this.libraryFolderId,
      activeCategory: this.libraryCategory,
      filterText: this.libraryFilterText,
      onSelectFolder: (folderId) => {
        this.libraryFolderId = folderId;
        this.dom.libraryFolderSelect.value = folderId;
        this.renderAll();
      },
      onAction,
    });
  }

  toggleMainVoiceSearch() {
    if (this.speechRec.isListening && this.activeVoiceTarget === 'search') {
      this.speechRec.stop();
      this.voiceStore.setState(VOICE_STATES.IDLE, 'Listening stopped. You can edit the words below.');
      return;
    }

    this.activeVoiceTarget = 'search';
    this.speechSynth.stop();

    this.speechRec.start({
      lang: this.preferences.speechLang,
      onStart: () => {
        this.voiceStore.setState(VOICE_STATES.LISTENING, 'Listening... speak naturally now.');
      },
      onInterim: (transcript) => {
        this.dom.searchInput.value = transcript;
        this.dom.searchClearBtn.hidden = false;
      },
      onFinal: (transcript) => {
        this.dom.searchInput.value = transcript;
        this.dom.searchClearBtn.hidden = false;
        this.voiceStore.setState(VOICE_STATES.IDLE, 'Heard your request. Edit below anytime if needed.');
        this.runSearch(transcript);
      },
      onError: ({ code, message }) => {
        const nextState = code === 'unsupported' ? VOICE_STATES.UNSUPPORTED : VOICE_STATES.ERROR;
        this.voiceStore.setState(nextState, message);
      },
    });
  }

  runSearch(rawQuery) {
    const query = String(rawQuery || '').trim();
    const result = searchMetadataDocuments(query, this.documents, {
      folderNameLookup: (folderId) => this.folderManager.getFolderName(folderId),
    });

    renderSearchResults({
      sectionEl: this.dom.resultsSection,
      headingEl: this.dom.resultsHeading,
      containerEl: this.dom.resultsContainer,
      result,
      onAction: (action, doc) => this.handleDocAction(action, doc),
    });

    if (result.status === 'confident') {
      this.speechSynth.speak(
        `Your file was found: ${result.primary.doc.description}`,
        { enabled: this.preferences.voiceReplyEnabled, lang: this.preferences.speechLang }
      );
    } else if (result.status === 'ambiguous') {
      this.speechSynth.speak(
        'I found multiple matching files. Please choose which one you mean.',
        { enabled: this.preferences.voiceReplyEnabled, lang: this.preferences.speechLang }
      );
    } else if (result.status === 'no_results') {
      this.speechSynth.speak(
        'I could not find a matching file. Try editing your words.',
        { enabled: this.preferences.voiceReplyEnabled, lang: this.preferences.speechLang }
      );
    }
  }

  openUploadModal(file) {
    this.pendingUploadFile = file;
    this.dom.uploadFileSummary.textContent = `Selected file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    this.dom.uploadDescription.value = '';
    this.dom.uploadTags.value = '';
    this.dom.suggestionPreview.hidden = true;
    this.dom.suggestionPreview.innerHTML = '';
    this.dom.suggestionStatusText.textContent =
      'Manual selection works anytime. You can also ask for a suggestion based only on your description and filename.';
    this.openModal(this.dom.uploadModal);
    this.speechSynth.speak('What should I remember this file as?', {
      enabled: this.preferences.voiceReplyEnabled,
      lang: this.preferences.speechLang,
    });
    setTimeout(() => this.dom.uploadDescription.focus(), 50);
  }

  startUploadDescriptionVoice() {
    if (!this.speechRec.isSupported()) {
      this.dom.uploadVoiceHint.textContent =
        'Voice input is unavailable in this browser. Please type your description above.';
      return;
    }

    if (this.speechRec.isListening && this.activeVoiceTarget === 'upload-description') {
      this.speechRec.stop();
      return;
    }

    this.activeVoiceTarget = 'upload-description';
    this.speechSynth.stop();
    this.dom.uploadMicBtn.textContent = 'Listening... (tap to stop)';

    this.speechRec.start({
      lang: this.preferences.speechLang,
      onInterim: (transcript) => {
        this.dom.uploadDescription.value = transcript;
      },
      onFinal: (transcript) => {
        this.dom.uploadDescription.value = transcript;
        this.dom.uploadMicBtn.textContent = 'Speak description';
        this.dom.uploadVoiceHint.textContent = 'Transcript added. Edit any words before saving.';
      },
      onError: ({ message }) => {
        this.dom.uploadMicBtn.textContent = 'Speak description';
        this.dom.uploadVoiceHint.textContent = message;
      },
      onEnd: () => {
        this.dom.uploadMicBtn.textContent = 'Speak description';
      },
    });
  }

  async handleSuggestOrganization() {
    if (!this.pendingUploadFile) return;
    const description = this.dom.uploadDescription.value.trim();
    if (!description) {
      this.dom.suggestionStatusText.textContent =
        'Please write or speak a short description first so Deo can suggest a folder.';
      return;
    }

    this.dom.suggestOrgBtn.disabled = true;
    this.dom.suggestOrgBtn.textContent = 'Checking...';

    const suggestion = await this.orgAdapter.suggestOrganization({
      filename: this.pendingUploadFile.name,
      fileType: this.pendingUploadFile.type,
      fileSize: this.pendingUploadFile.size,
      description,
      folders: this.folders,
      categories: DEO_CONFIG.CATEGORIES,
    });

    this.dom.suggestOrgBtn.disabled = false;
    this.dom.suggestOrgBtn.textContent = 'Suggest category & folder';

    this.dom.suggestionStatusText.textContent = suggestion.note;
    this.dom.suggestionPreview.hidden = false;
    this.dom.suggestionPreview.innerHTML = '';

    const summary = document.createElement('p');
    summary.style.margin = '0';
    summary.textContent = `Suggested: Category "${suggestion.category}", Folder "${suggestion.folderName}", Tags: ${suggestion.tags.join(', ')}`;

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'btn btn-secondary btn-sm';
    applyBtn.textContent = 'Apply suggestion';
    applyBtn.addEventListener('click', () => {
      this.dom.uploadCategory.value = suggestion.category;
      this.dom.uploadFolder.value = suggestion.folderId;
      this.dom.uploadTags.value = suggestion.tags.join(', ');
      this.dom.suggestionPreview.hidden = true;
    });

    this.dom.suggestionPreview.append(summary, applyBtn);
  }

  async handleSaveNewDocument(e) {
    e.preventDefault();
    if (!this.pendingUploadFile) return;

    try {
      await this.documentManager.saveNewDocument({
        file: this.pendingUploadFile,
        description: this.dom.uploadDescription.value,
        category: this.dom.uploadCategory.value,
        tags: this.dom.uploadTags.value,
        folderId: this.dom.uploadFolder.value,
      });

      this.pendingUploadFile = null;
      this.closeModal(this.dom.uploadModal);
      await this.refreshData();
      this.notifications.show('Your document has been saved.', 'success');
      this.speechSynth.speak('Your document has been saved.', {
        enabled: this.preferences.voiceReplyEnabled,
        lang: this.preferences.speechLang,
      });
    } catch (err) {
      this.notifications.show(err.message || 'Could not save document.', 'error');
    }
  }

  async handleDocAction(action, doc) {
    try {
      if (action === 'open') {
        this.activePreviewDoc = doc;
        this.dom.previewTitle.textContent = doc.description;
        await this.fileActions.openInPreview(doc, this.dom.previewBody);
        this.openModal(this.dom.previewModal);
        return;
      }

      if (action === 'download') {
        await this.fileActions.downloadFile(doc);
        this.notifications.show(`Downloaded "${doc.filename}".`, 'success');
        return;
      }

      if (action === 'share') {
        const res = await this.fileActions.shareFile(doc);
        if (res.method === 'download-fallback') {
          this.notifications.show(
            `Direct sharing is unavailable in this browser, so "${doc.filename}" was downloaded for you to share.`,
            'warn'
          );
        } else if (res.method === 'web-share') {
          this.notifications.show(`Shared "${doc.filename}".`, 'success');
        }
        return;
      }

      if (action === 'edit') {
        this.dom.editDocId.value = doc.id;
        this.dom.editFileSummary.textContent = `File: ${doc.filename}`;
        this.dom.editDescription.value = doc.description;
        this.dom.editCategory.value = doc.category;
        this.dom.editFolder.value = doc.folderId;
        this.dom.editTags.value = Array.isArray(doc.tags) ? doc.tags.join(', ') : '';
        this.openModal(this.dom.editModal);
        return;
      }

      if (action === 'delete') {
        this.pendingDeleteDoc = doc;
        this.dom.deleteModalText.textContent =
          `Delete "${doc.description}" (${doc.filename}) from this browser? This cannot be undone.`;
        this.openModal(this.dom.deleteModal);
      }
    } catch (err) {
      this.notifications.show(err.message || 'Action could not be completed.', 'error');
    }
  }

  async handleSaveEditedDocument(e) {
    e.preventDefault();
    const id = this.dom.editDocId.value;
    try {
      await this.documentManager.updateDocumentDetails(id, {
        description: this.dom.editDescription.value,
        category: this.dom.editCategory.value,
        folderId: this.dom.editFolder.value,
        tags: this.dom.editTags.value,
      });
      this.closeModal(this.dom.editModal);
      await this.refreshData();
      if (!this.dom.resultsSection.hidden && this.dom.searchInput.value.trim()) {
        this.runSearch(this.dom.searchInput.value);
      }
      this.notifications.show('Document details updated.', 'success');
    } catch (err) {
      this.notifications.show(err.message || 'Could not update details.', 'error');
    }
  }

  async confirmDeleteDocument() {
    if (!this.pendingDeleteDoc) return;
    const doc = this.pendingDeleteDoc;
    try {
      await this.documentManager.deleteDocument(doc.id);
      this.pendingDeleteDoc = null;
      this.closeModal(this.dom.deleteModal);
      await this.refreshData();
      if (!this.dom.resultsSection.hidden && this.dom.searchInput.value.trim()) {
        this.runSearch(this.dom.searchInput.value);
      }
      this.notifications.show(`Deleted "${doc.filename}".`, 'success');
    } catch (err) {
      this.notifications.show(err.message || 'Could not delete document.', 'error');
    }
  }

  handleCreateFolder(e) {
    e.preventDefault();
    try {
      const folder = this.folderManager.createFolder(this.dom.newFolderName.value);
      this.dom.newFolderName.value = '';
      this.closeModal(this.dom.folderModal);
      this.folders = this.folderManager.listFolders();
      this.populateAllSelects();
      this.renderAll();
      this.notifications.show(`Folder "${folder.name}" is ready.`, 'success');
    } catch (err) {
      this.notifications.show(err.message || 'Could not create folder.', 'error');
    }
  }

  async handleLoadDemoSamples() {
    try {
      const added = await this.documentManager.loadDemoSamples();
      await this.refreshData();
      this.notifications.show(
        added > 0
          ? `Added ${added} clearly-labeled demo sample documents.`
          : 'Sample demo documents are already loaded.',
        'success'
      );
    } catch (err) {
      this.notifications.show(err.message || 'Could not load demo samples.', 'error');
    }
  }

  openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
  }

  closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
    if (modalEl === this.dom.previewModal) {
      this.fileActions.revokePreviewUrl();
      this.dom.previewBody.innerHTML = '';
      this.activePreviewDoc = null;
    }
  }
}

const app = new DeoApp();
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
