// LinkedIn Content Filter - Content Script
// Identifies and hides suggested and promoted posts

class LinkedInContentFilter {
  constructor() {
    this.processedPosts = [];
    this.observer = null;
    this.isEnabled = true;
    this.settings = {
      hideSuggested: true,
      hidePromoted: true,
      highlightSuggested: false,
      highlightPromoted: false
    };

    this.init();
  }

  async init() {
    // Load settings from storage
    await this.loadSettings();

    // Wait for page to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.startFiltering();
      });
    } else {
      this.startFiltering();
    }
  }

  startFiltering() {
    // Start filtering existing content
    this.filterExistingPosts();

    // Set up observer for new content (lazy loading)
    this.setupObserver();

    // Set up periodic check for missed posts
    this.setupPeriodicCheck();

    // Set up scroll listener for lazy loading
    this.setupScrollListener();

    // Update badge counter
    this.updateBadge();

    console.log('LinkedIn Filter: Filtering system initialized');
  }

  setupPeriodicCheck() {
    // Check for new posts every 3 seconds to catch any missed by MutationObserver
    setInterval(() => {
      if (this.isEnabled) {
        this.filterExistingPosts();
      }
    }, 3000);
  }

  setupScrollListener() {
    let scrollTimeout;

    // Throttled scroll listener to trigger filtering after scrolling stops
    window.addEventListener('scroll', () => {
      if (!this.isEnabled) return;

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        // Filter posts after scroll ends (likely new content loaded)
        this.filterExistingPosts();
      }, 500); // Wait 500ms after scroll stops
    }, { passive: true });

    console.log('LinkedIn Filter: Scroll listener set up for lazy loading');
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.local.get(['isEnabled', 'settings']);
      this.isEnabled = result.isEnabled !== false; // Default to true
      this.settings = { ...this.settings, ...result.settings };
    } catch (error) {
      console.log('Using default settings');
    }
  }

  filterExistingPosts() {
    if (!this.isEnabled) return;

    // Use multiple selectors to catch all LinkedIn post formats
    const postSelectors = [
      '[data-urn*="urn:li:activity"]',
      '.feed-shared-update-v2',
      '.occludable-update',
      '[data-id*="urn:li:activity"]'
    ];

    let totalPosts = 0;

    postSelectors.forEach(selector => {
      const posts = document.querySelectorAll(selector);
      posts.forEach(post => {
        this.analyzePost(post);
        totalPosts++;
      });
    });

    if (totalPosts > 0) {
      console.log(`LinkedIn Filter: Analyzed ${totalPosts} existing posts`);
    }
  }

  setupObserver() {
    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new MutationObserver((mutations) => {
      if (!this.isEnabled) return;

      let newPostsFound = 0;

      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Multiple selectors for LinkedIn posts to handle different layouts
            const postSelectors = [
              '[data-urn*="urn:li:activity"]',
              '.feed-shared-update-v2',
              '.occludable-update',
              '[data-id*="urn:li:activity"]'
            ];

            let posts = [];

            // Check if the node itself is a post
            for (const selector of postSelectors) {
              if (node.matches && node.matches(selector)) {
                posts.push(node);
                break;
              }
            }

            // Check if the node contains posts
            if (posts.length === 0 && node.querySelectorAll) {
              for (const selector of postSelectors) {
                const foundPosts = node.querySelectorAll(selector);
                if (foundPosts.length > 0) {
                  posts = Array.from(foundPosts);
                  break;
                }
              }
            }

            // Process found posts
            posts.forEach(post => {
              this.analyzePost(post);
              newPostsFound++;
            });
          }
        });
      });

      // Debug logging for lazy loading
      if (newPostsFound > 0) {
        console.log(`LinkedIn Filter: Processed ${newPostsFound} new posts from lazy loading`);
        this.updateBadge();
      }
    });

    // Observe with comprehensive options for LinkedIn's dynamic content
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false, // Don't watch attribute changes for performance
      attributeOldValue: false,
      characterData: false,
      characterDataOldValue: false
    });

    console.log('LinkedIn Filter: MutationObserver set up for lazy loading');
  }

  analyzePost(postElement) {
    if (!postElement || postElement.dataset.processed) return;

    const postData = this.extractPostData(postElement);
    const filterResult = this.shouldProcessPost(postElement, postData);

    if (filterResult) {
      this.processPost(postElement, postData, filterResult);
    }
  }

  extractPostData(postElement) {
    const authorElement = postElement.querySelector('.update-components-actor__name');
    const contentElement = postElement.querySelector('.feed-shared-update-v2__description-wrapper');
    
    return {
      author: authorElement ? authorElement.textContent.trim() : 'Unknown Author',
      content: contentElement ? contentElement.textContent.trim().substring(0, 100) : '',
      timestamp: new Date().toISOString(),
      element: postElement
    };
  }

  shouldProcessPost(postElement, postData) {
    // Check for suggested posts
    if (this.isSuggestedPost(postElement)) {
      if (this.settings.hideSuggested) {
        return { action: 'hide', reason: 'Suggested Post', type: 'suggested' };
      } else if (this.settings.highlightSuggested) {
        return { action: 'highlight', reason: 'Suggested Post', type: 'suggested' };
      }
    }

    // Check for promoted posts
    if (this.isPromotedPost(postElement)) {
      if (this.settings.hidePromoted) {
        return { action: 'hide', reason: 'Promoted Post', type: 'promoted' };
      } else if (this.settings.highlightPromoted) {
        return { action: 'highlight', reason: 'Promoted Post', type: 'promoted' };
      }
    }

    return null;
  }

  isSuggestedPost(postElement) {
    // Primary method: Look for the specific HTML structure for suggested posts
    const suggestedSpan = postElement.querySelector('.update-components-header__text-view');
    if (suggestedSpan && suggestedSpan.textContent.trim() === 'Suggested') {
      console.log('LinkedIn Filter: Found suggested post via HTML selector', suggestedSpan);
      return true;
    }

    // Additional selectors for suggested posts
    const additionalSelectors = [
      'span:contains("Suggested")',
      '.feed-shared-actor__sub-description:contains("Suggested")',
      '.update-components-actor__sub-description:contains("Suggested")'
    ];

    // Check for other possible suggested post indicators
    const suggestedElements = postElement.querySelectorAll('span, div');
    for (const element of suggestedElements) {
      const text = element.textContent.trim();
      if (text === 'Suggested' || text === 'Suggested for you') {
        console.log('LinkedIn Filter: Found suggested post via text match', element);
        return true;
      }
    }

    // Fallback method: Look for common suggested post text patterns
    const suggestedIndicators = [
      'suggested for you',
      'you might like',
      'recommended for you',
      'similar to posts you\'ve liked'
    ];

    const textContent = postElement.textContent.toLowerCase();
    const foundIndicator = suggestedIndicators.find(indicator => textContent.includes(indicator));
    if (foundIndicator) {
      console.log('LinkedIn Filter: Found suggested post via text pattern:', foundIndicator);
      return true;
    }

    return false;
  }

  isPromotedPost(postElement) {
    // Primary method: Look for the specific HTML structure for promoted posts
    const promotedSpan = postElement.querySelector('.update-components-header__text-view');
    if (promotedSpan && promotedSpan.textContent.trim() === 'Promoted') {
      console.log('LinkedIn Filter: Found promoted post via HTML selector', promotedSpan);
      return true;
    }

    // Additional check for other possible promoted post indicators
    const promotedElements = postElement.querySelectorAll('span, div');
    for (const element of promotedElements) {
      const text = element.textContent.trim();
      if (text === 'Promoted') {
        console.log('LinkedIn Filter: Found promoted post via text match', element);
        return true;
      }
    }

    return false;
  }

  processPost(postElement, postData, filterResult) {
    // Mark as processed to avoid reprocessing
    postElement.dataset.processed = 'true';
    postElement.dataset.processType = filterResult.action;
    postElement.dataset.filterReason = filterResult.reason;

    if (filterResult.action === 'hide') {
      this.hidePost(postElement, postData, filterResult);
    } else if (filterResult.action === 'highlight') {
      this.highlightPost(postElement, postData, filterResult);
    }

    // Add to processed posts list
    const processedPost = {
      id: Date.now() + Math.random(),
      author: postData.author,
      content: postData.content,
      reason: filterResult.reason,
      action: filterResult.action,
      type: filterResult.type,
      timestamp: postData.timestamp,
      url: window.location.href
    };

    this.processedPosts.push(processedPost);

    // Store in session storage for popup access
    this.saveProcessedPosts();

    // Update badge counter (only count hidden posts for badge)
    if (filterResult.action === 'hide') {
      this.updateBadge();
    }
  }

  hidePost(postElement, postData, filterResult) {
    // Hide the post
    postElement.style.display = 'none';

    // Remove any highlight styling
    this.removeHighlight(postElement);
  }

  highlightPost(postElement, postData, filterResult) {
    // Remove hide styling
    postElement.style.display = '';

    // Add red background highlight
    postElement.style.backgroundColor = '#ffebee';
    postElement.style.border = '2px solid #f44336';
    postElement.style.borderRadius = '8px';
    postElement.style.padding = '8px';
    postElement.style.margin = '8px 0';

    // No indicator element - just the red background as requested
  }

  removeHighlight(postElement) {
    // Remove highlight styling
    postElement.style.backgroundColor = '';
    postElement.style.border = '';
    postElement.style.borderRadius = '';
    postElement.style.padding = '';
    postElement.style.margin = '';
  }

  async saveProcessedPosts() {
    try {
      await chrome.storage.session.set({
        processedPosts: this.processedPosts.slice(-100) // Keep only last 100
      });
    } catch (error) {
      console.error('Failed to save processed posts:', error);
    }
  }

  async updateBadge() {
    try {
      // Only count hidden posts for badge counter
      const hiddenCount = this.processedPosts.filter(post => post.action === 'hide').length;
      await chrome.runtime.sendMessage({
        action: 'updateBadge',
        count: hiddenCount
      });
    } catch (error) {
      console.error('Failed to update badge:', error);
    }
  }

  // Listen for settings changes
  async handleSettingsChange(changes) {
    if (changes.isEnabled) {
      this.isEnabled = changes.isEnabled.newValue;
      if (this.isEnabled) {
        this.filterExistingPosts();
      } else {
        this.resetAllPosts();
      }
    }

    if (changes.settings) {
      this.settings = { ...this.settings, ...changes.settings.newValue };
      this.reprocessAllPosts();
    }
  }

  resetAllPosts() {
    const processedPosts = document.querySelectorAll('[data-processed="true"]');
    processedPosts.forEach(post => {
      post.style.display = '';
      this.removeHighlight(post);
      delete post.dataset.processed;
      delete post.dataset.processType;
      delete post.dataset.filterReason;
    });
    this.processedPosts = [];
    this.saveProcessedPosts();
    this.updateBadge();
  }

  reprocessAllPosts() {
    // Reset all processed posts
    const processedPosts = document.querySelectorAll('[data-processed="true"]');
    processedPosts.forEach(post => {
      post.style.display = '';
      this.removeHighlight(post);
      delete post.dataset.processed;
      delete post.dataset.processType;
      delete post.dataset.filterReason;
    });

    // Clear processed posts list
    this.processedPosts = [];

    // Reprocess all posts with new settings
    this.filterExistingPosts();
  }
}

// Initialize the content filter
const contentFilter = new LinkedInContentFilter();

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    contentFilter.handleSettingsChange(changes);
  }
});
