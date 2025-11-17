# LinkedIn Content Filter - Feature Update

## New Toggle Options Added

The extension now includes enhanced control options for handling suggested and promoted posts:

### New Features

#### 1. **Hide vs Highlight Toggle Options**

**Suggested Posts:**
- ✅ **Hide Suggested Posts** - Completely hide posts suggested by LinkedIn's algorithm
- ✅ **Add Red Background to Suggested Posts** - Show suggested posts with red background highlighting

**Promoted Posts:**
- ✅ **Hide Promoted Posts** - Completely hide sponsored content and advertisements  
- ✅ **Add Red Background to Promoted Posts** - Show promoted posts with red background highlighting

#### 2. **Mutually Exclusive Options**
- When you enable "Hide", the "Highlight" option is automatically disabled
- When you enable "Highlight", the "Hide" option is automatically disabled
- This prevents conflicts and ensures clear behavior

#### 3. **Visual Indicators**
- **Hidden Posts**: Completely removed from view (original behavior)
- **Highlighted Posts**: 
  - Red background with border
  - Small indicator showing the reason (🔍 Suggested Post / 🔍 Promoted Post)
  - Posts remain visible but clearly marked

#### 4. **Updated Popup Interface**
- **Filtered Posts Tab**: Now shows both hidden and highlighted posts
- **Action Indicators**: Each post shows whether it was "Hidden" or "Highlighted"
- **Color Coding**: Different styling for hidden vs highlighted posts in the list

### How to Use

1. **Open Extension Popup**: Click the LinkedIn Content Filter icon
2. **Go to Settings Tab**: Click the "Settings" tab
3. **Choose Your Preference**:
   - For **Suggested Posts**: Choose either "Hide" OR "Add Red Background"
   - For **Promoted Posts**: Choose either "Hide" OR "Add Red Background"
4. **Refresh LinkedIn**: Refresh the LinkedIn page to apply new settings

### Technical Changes

#### Updated Files:
- `content-script.js` - Added highlighting functionality
- `popup.html` - New toggle controls in settings
- `popup.js` - Logic for mutually exclusive toggles
- `popup.css` - Styling for highlighted post indicators
- `storage-utils.js` - Support for new settings
- `background.js` - Updated default settings

#### New Settings Structure:
```javascript
{
  isEnabled: true,
  hideSuggested: true,        // Hide suggested posts
  hidePromoted: true,         // Hide promoted posts
  highlightSuggested: false,  // Highlight suggested posts
  highlightPromoted: false    // Highlight promoted posts
}
```

### Benefits

1. **Flexibility**: Choose between hiding or highlighting unwanted content
2. **Awareness**: See what content LinkedIn is promoting/suggesting
3. **Control**: Fine-grained control over different content types
4. **Transparency**: Clear indication of why posts are being filtered

### Testing

To test the new features:

1. **Install Updated Extension**: Reload the extension in Chrome
2. **Test Hide Mode**: Enable hide options and verify posts disappear
3. **Test Highlight Mode**: Enable highlight options and verify red backgrounds appear
4. **Test Mutual Exclusion**: Verify that enabling one option disables the other
5. **Check Popup**: Verify filtered posts list shows correct action indicators

### Backward Compatibility

- Existing users will maintain their current "hide" settings
- New highlight options default to "off"
- All existing functionality remains unchanged

This update provides users with more control and transparency over their LinkedIn content filtering experience while maintaining the clean, focused feed they expect.
