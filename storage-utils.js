// LinkedIn Content Filter - Storage Utilities
// Centralized storage management for consistency across scripts

class StorageManager {
  constructor() {
    this.defaultSettings = {
      isEnabled: true,
      hideSuggested: true,
      hidePromoted: true,
      highlightSuggested: false,
      highlightPromoted: false
    };
  }

  // Settings Management (Local Storage - Persistent)
  async getSettings() {
    try {
      const result = await chrome.storage.local.get(['isEnabled', 'settings']);
      return {
        isEnabled: result.isEnabled !== false,
        ...this.defaultSettings,
        ...result.settings
      };
    } catch (error) {
      console.error('Failed to get settings:', error);
      return this.defaultSettings;
    }
  }

  async saveSettings(settings) {
    try {
      await chrome.storage.local.set({
        isEnabled: settings.isEnabled,
        settings: {
          hideSuggested: settings.hideSuggested,
          hidePromoted: settings.hidePromoted,
          highlightSuggested: settings.highlightSuggested,
          highlightPromoted: settings.highlightPromoted
        }
      });
      return true;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  }

  async toggleExtension(enabled) {
    try {
      await chrome.storage.local.set({ isEnabled: enabled });
      return true;
    } catch (error) {
      console.error('Failed to toggle extension:', error);
      return false;
    }
  }

  // Processed Posts Management (Session Storage - Per Tab Session)
  async getProcessedPosts() {
    try {
      const result = await chrome.storage.session.get('processedPosts');
      return result.processedPosts || [];
    } catch (error) {
      console.error('Failed to get processed posts:', error);
      return [];
    }
  }

  async saveProcessedPosts(posts) {
    try {
      // Limit to last 100 posts to prevent memory issues
      const limitedPosts = posts.slice(-100);
      await chrome.storage.session.set({ processedPosts: limitedPosts });
      return true;
    } catch (error) {
      console.error('Failed to save processed posts:', error);
      return false;
    }
  }

  async addProcessedPost(post) {
    try {
      const currentPosts = await this.getProcessedPosts();
      const newPost = {
        id: Date.now() + Math.random(),
        author: post.author || 'Unknown Author',
        content: (post.content || '').substring(0, 200), // Limit content length
        reason: post.reason || 'Unknown',
        action: post.action || 'hide',
        type: post.type || 'unknown',
        timestamp: post.timestamp || new Date().toISOString(),
        url: post.url || window.location.href
      };

      currentPosts.push(newPost);
      await this.saveProcessedPosts(currentPosts);
      return newPost;
    } catch (error) {
      console.error('Failed to add processed post:', error);
      return null;
    }
  }

  async clearProcessedPosts() {
    try {
      await chrome.storage.session.set({ processedPosts: [] });
      return true;
    } catch (error) {
      console.error('Failed to clear processed posts:', error);
      return false;
    }
  }

  // Badge Count Management (Session Storage - Per Tab)
  async getBadgeCount(tabId) {
    try {
      const result = await chrome.storage.session.get(`badgeCount_${tabId}`);
      return result[`badgeCount_${tabId}`] || 0;
    } catch (error) {
      console.error('Failed to get badge count:', error);
      return 0;
    }
  }

  async saveBadgeCount(tabId, count) {
    try {
      await chrome.storage.session.set({ [`badgeCount_${tabId}`]: count });
      return true;
    } catch (error) {
      console.error('Failed to save badge count:', error);
      return false;
    }
  }

  async clearTabData(tabId) {
    try {
      await chrome.storage.session.remove([
        `badgeCount_${tabId}`,
        'processedPosts'
      ]);
      return true;
    } catch (error) {
      console.error('Failed to clear tab data:', error);
      return false;
    }
  }

  // Data Export/Import (Future Enhancement)
  async exportSettings() {
    try {
      const settings = await this.getSettings();
      const data = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        settings: settings
      };
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Failed to export settings:', error);
      return null;
    }
  }

  async importSettings(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      if (data.settings) {
        await this.saveSettings(data.settings);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import settings:', error);
      return false;
    }
  }

  // Storage Event Listeners
  onSettingsChanged(callback) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'local' && (changes.isEnabled || changes.settings)) {
        callback(changes);
      }
    });
  }

  onProcessedPostsChanged(callback) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'session' && changes.processedPosts) {
        callback(changes.processedPosts);
      }
    });
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
} else if (typeof window !== 'undefined') {
  window.StorageManager = StorageManager;
}
