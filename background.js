// LinkedIn Content Filter - Background Script (Service Worker)
// Handles badge updates and coordinates between content script and popup

class BackgroundManager {
  constructor() {
    this.init();
  }

  init() {
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });

    // Listen for tab updates to reset badge when navigating
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url && tab.url.includes('linkedin.com')) {
        this.resetBadgeForTab(tabId);
      }
    });

    // Initialize default settings on install
    chrome.runtime.onInstalled.addListener(() => {
      this.initializeSettings();
    });
  }

  async handleMessage(message, sender, sendResponse) {
    switch (message.action) {
      case 'updateBadge':
        await this.updateBadge(sender.tab.id, message.count);
        sendResponse({ success: true });
        break;
        
      case 'getBadgeCount':
        const count = await this.getBadgeCount(sender.tab.id);
        sendResponse({ count });
        break;
        
      case 'resetBadge':
        await this.resetBadgeForTab(sender.tab.id);
        sendResponse({ success: true });
        break;
        
      default:
        sendResponse({ error: 'Unknown action' });
    }
  }

  async updateBadge(tabId, count) {
    try {
      const badgeText = count > 0 ? count.toString() : '';
      const badgeColor = count > 0 ? '#1976d2' : '#666666';
      
      await chrome.action.setBadgeText({
        text: badgeText,
        tabId: tabId
      });
      
      await chrome.action.setBadgeBackgroundColor({
        color: badgeColor,
        tabId: tabId
      });

      // Store badge count for this tab
      await chrome.storage.session.set({
        [`badgeCount_${tabId}`]: count
      });
      
    } catch (error) {
      console.error('Failed to update badge:', error);
    }
  }

  async getBadgeCount(tabId) {
    try {
      const result = await chrome.storage.session.get(`badgeCount_${tabId}`);
      return result[`badgeCount_${tabId}`] || 0;
    } catch (error) {
      console.error('Failed to get badge count:', error);
      return 0;
    }
  }

  async resetBadgeForTab(tabId) {
    try {
      await this.updateBadge(tabId, 0);
      
      // Clear processed posts for this tab
      await chrome.storage.session.remove([
        `badgeCount_${tabId}`,
        'processedPosts'
      ]);
      
    } catch (error) {
      console.error('Failed to reset badge:', error);
    }
  }

  async initializeSettings() {
    try {
      const result = await chrome.storage.local.get(['isEnabled', 'settings']);
      
      // Set default settings if they don't exist
      if (result.isEnabled === undefined) {
        await chrome.storage.local.set({
          isEnabled: true,
          settings: {
            hideSuggested: true,
            hidePromoted: true,
            highlightSuggested: false,
            highlightPromoted: false
          }
        });
      }
      
    } catch (error) {
      console.error('Failed to initialize settings:', error);
    }
  }

  // Handle extension icon click
  async handleActionClick(tab) {
    // The popup will handle the UI, but we can perform any background tasks here
    console.log('Extension icon clicked for tab:', tab.id);
  }
}

// Initialize the background manager
const backgroundManager = new BackgroundManager();

// Handle extension icon clicks (if needed for additional functionality)
chrome.action.onClicked.addListener((tab) => {
  backgroundManager.handleActionClick(tab);
});
