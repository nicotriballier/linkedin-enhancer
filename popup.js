// LinkedIn Content Filter - Popup Script
// Handles popup interface interactions and data display

class PopupManager {
  constructor() {
    this.processedPosts = [];
    this.settings = {
      isEnabled: true,
      hideSuggested: true,
      hidePromoted: true,
      highlightSuggested: false,
      highlightPromoted: false
    };

    this.init();
  }

  async init() {
    // Load current settings and data
    await this.loadSettings();
    await this.loadProcessedPosts();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Update UI
    this.updateUI();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.local.get(['isEnabled', 'settings']);
      this.settings.isEnabled = result.isEnabled !== false;
      this.settings = { ...this.settings, ...result.settings };
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  async loadProcessedPosts() {
    try {
      const result = await chrome.storage.session.get('processedPosts');
      this.processedPosts = result.processedPosts || [];
    } catch (error) {
      console.error('Failed to load processed posts:', error);
    }
  }

  setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });

    // Master toggle
    const masterToggle = document.getElementById('masterToggle');
    masterToggle.addEventListener('change', (e) => {
      this.toggleExtension(e.target.checked);
    });

    // Settings checkboxes
    document.getElementById('hideSuggested').addEventListener('change', (e) => {
      this.updateSetting('hideSuggested', e.target.checked);
      // If hiding is enabled, disable highlighting
      if (e.target.checked) {
        document.getElementById('highlightSuggested').checked = false;
        this.updateSetting('highlightSuggested', false);
      }
    });

    document.getElementById('hidePromoted').addEventListener('change', (e) => {
      this.updateSetting('hidePromoted', e.target.checked);
      // If hiding is enabled, disable highlighting
      if (e.target.checked) {
        document.getElementById('highlightPromoted').checked = false;
        this.updateSetting('highlightPromoted', false);
      }
    });

    document.getElementById('highlightSuggested').addEventListener('change', (e) => {
      this.updateSetting('highlightSuggested', e.target.checked);
      // If highlighting is enabled, disable hiding
      if (e.target.checked) {
        document.getElementById('hideSuggested').checked = false;
        this.updateSetting('hideSuggested', false);
      }
    });

    document.getElementById('highlightPromoted').addEventListener('change', (e) => {
      this.updateSetting('highlightPromoted', e.target.checked);
      // If highlighting is enabled, disable hiding
      if (e.target.checked) {
        document.getElementById('hidePromoted').checked = false;
        this.updateSetting('hidePromoted', false);
      }
    });

    // Clear list button
    document.getElementById('clearList').addEventListener('click', () => {
      this.clearProcessedPosts();
    });
  }

  switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
  }

  async toggleExtension(enabled) {
    this.settings.isEnabled = enabled;
    await chrome.storage.local.set({ isEnabled: enabled });
    this.updateUI();
  }

  async updateSetting(key, value) {
    this.settings[key] = value;
    const settings = {
      hideSuggested: this.settings.hideSuggested,
      hidePromoted: this.settings.hidePromoted,
      highlightSuggested: this.settings.highlightSuggested,
      highlightPromoted: this.settings.highlightPromoted
    };
    await chrome.storage.local.set({ settings });
  }

  async clearProcessedPosts() {
    this.processedPosts = [];
    await chrome.storage.session.set({ processedPosts: [] });

    // Reset badge
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.runtime.sendMessage({ action: 'resetBadge' });

    this.updateUI();
  }

  updateUI() {
    // Update master toggle
    document.getElementById('masterToggle').checked = this.settings.isEnabled;

    // Update settings checkboxes
    document.getElementById('hideSuggested').checked = this.settings.hideSuggested;
    document.getElementById('hidePromoted').checked = this.settings.hidePromoted;
    document.getElementById('highlightSuggested').checked = this.settings.highlightSuggested;
    document.getElementById('highlightPromoted').checked = this.settings.highlightPromoted;

    // Update processed posts count
    document.getElementById('processedCount').textContent = this.processedPosts.length;

    // Update processed posts list
    this.renderProcessedPosts();
  }

  renderProcessedPosts() {
    const container = document.getElementById('processedPostsList');

    if (this.processedPosts.length === 0) {
      container.innerHTML = `
        <div class="no-posts">
          <p>No posts processed yet</p>
          <small>Filtered posts will appear here</small>
        </div>
      `;
      return;
    }

    const postsHtml = this.processedPosts
      .slice()
      .reverse() // Show newest first
      .map(post => this.createPostHTML(post))
      .join('');

    container.innerHTML = postsHtml;
  }

  createPostHTML(post) {
    const timeAgo = this.getTimeAgo(new Date(post.timestamp));
    const truncatedContent = post.content.length > 80
      ? post.content.substring(0, 80) + '...'
      : post.content;

    const actionText = post.action === 'hide' ? 'Hidden' : 'Highlighted';
    const actionClass = post.action === 'hide' ? 'post-hidden' : 'post-highlighted';

    return `
      <div class="post-item ${actionClass}">
        <div class="post-author">${this.escapeHtml(post.author)}</div>
        <div class="post-content">${this.escapeHtml(truncatedContent)}</div>
        <div class="post-meta">
          <span class="post-reason">${post.reason}</span>
          <span class="post-action">${actionText}</span>
          <span class="post-time">${timeAgo}</span>
        </div>
      </div>
    `;
  }

  getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});
