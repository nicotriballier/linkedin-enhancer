# LinkedIn Content Filter - Testing Guide

## Installation for Testing

1. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

2. **Load the Extension**
   - Click "Load unpacked"
   - Select the `linkedin-enhancer` folder
   - Extension should appear in the list

3. **Verify Installation**
   - Extension icon should appear in Chrome toolbar
   - Icon should show the LinkedIn filter symbol

## Testing Checklist

### Basic Functionality
- [ ] Extension loads without errors
- [ ] Extension icon appears in toolbar
- [ ] Popup opens when clicking extension icon
- [ ] No console errors in browser developer tools

### LinkedIn Integration
- [ ] Navigate to LinkedIn.com
- [ ] Extension activates on LinkedIn pages
- [ ] Content script loads without errors
- [ ] Badge counter appears on extension icon

### Content Filtering
- [ ] Suggested posts are hidden (look for "Suggested for you" posts)
- [ ] Promoted posts are hidden (look for "Sponsored" or "Promoted" posts)
- [ ] Badge counter updates when posts are hidden
- [ ] Regular posts from connections remain visible

### Popup Interface
- [ ] **Hidden Posts Tab**:
  - [ ] Shows count of hidden posts
  - [ ] Lists hidden posts with author names
  - [ ] Shows post content previews
  - [ ] Displays filtering reason (Suggested/Promoted)
  - [ ] Shows timestamps
  - [ ] "Clear List" button works

- [ ] **Settings Tab**:
  - [ ] Master toggle enables/disables extension
  - [ ] "Hide Suggested Posts" checkbox works
  - [ ] "Hide Promoted Posts" checkbox works
  - [ ] Settings persist after closing popup

### Settings Persistence
- [ ] Settings saved when changed
- [ ] Settings persist after browser restart
- [ ] Settings apply immediately when changed

### Performance
- [ ] LinkedIn loads normally with extension
- [ ] Scrolling performance is not affected
- [ ] No noticeable delay in page interactions
- [ ] Memory usage remains reasonable

## Manual Testing Steps

### Test Suggested Post Filtering
1. Go to LinkedIn feed
2. Look for posts with "Suggested for you" text
3. Verify these posts are hidden
4. Check badge counter increases
5. Open popup and verify posts appear in hidden list

### Test Promoted Post Filtering
1. Look for sponsored/promoted content
2. Verify these posts are hidden
3. Check badge counter updates
4. Verify posts appear in popup list with "Promoted" reason

### Test Settings
1. Open popup settings tab
2. Disable "Hide Suggested Posts"
3. Refresh LinkedIn page
4. Verify suggested posts now appear
5. Re-enable setting and verify posts are hidden again

### Test Badge Counter
1. Navigate to LinkedIn
2. Scroll through feed
3. Watch badge counter update as posts are filtered
4. Navigate to different LinkedIn page
5. Verify badge resets to 0

### Test Popup List
1. Filter some posts by scrolling LinkedIn feed
2. Open extension popup
3. Verify hidden posts list shows:
   - Correct author names
   - Content previews
   - Filtering reasons
   - Recent timestamps
4. Click "Clear List" and verify list empties

## Debugging

### Console Errors
- Open Chrome DevTools (F12)
- Check Console tab for errors
- Look for errors in both page console and extension console

### Extension Console
- Go to `chrome://extensions/`
- Click "Inspect views: service worker" under the extension
- Check for background script errors

### Storage Inspection
- In DevTools, go to Application tab
- Check Local Storage and Session Storage
- Verify settings and hidden posts data

## Common Issues

### Extension Not Loading
- Check manifest.json syntax
- Verify all file paths are correct
- Check for JavaScript syntax errors

### Posts Not Being Hidden
- Check LinkedIn DOM structure hasn't changed
- Verify content script selectors are correct
- Check if LinkedIn uses different text for suggested/promoted posts

### Badge Not Updating
- Check background script for errors
- Verify message passing between scripts
- Check storage permissions

### Popup Not Working
- Check popup.html loads correctly
- Verify popup.js has no errors
- Check CSS styling issues

## Performance Testing

### Memory Usage
- Open Chrome Task Manager (Shift+Esc)
- Monitor extension memory usage
- Should stay under 10MB

### CPU Usage
- Monitor CPU usage while scrolling LinkedIn
- Should not cause significant CPU spikes

### Network Impact
- Extension should not make any network requests
- All processing should be local

## Browser Compatibility

Test on:
- [ ] Chrome (latest version)
- [ ] Chrome (version 88+)
- [ ] Microsoft Edge (Chromium-based)
- [ ] Brave Browser

## Reporting Issues

When reporting issues, include:
1. Browser version
2. Extension version
3. Steps to reproduce
4. Console error messages
5. Screenshots if applicable
