# LinkedIn Content Filter - Debug Guide

## Debugging Post Detection

The extension now includes console logging to help identify how posts are being detected. This is useful for troubleshooting and improving the detection accuracy.

### How to Enable Debug Mode

1. **Open Chrome DevTools**:
   - Right-click on LinkedIn page → "Inspect"
   - Or press F12

2. **Go to Console Tab**:
   - Click on the "Console" tab in DevTools

3. **Filter for Extension Messages**:
   - Type `LinkedIn Filter` in the console filter box
   - This will show only messages from our extension

### Debug Messages

The extension logs the following information:

#### Suggested Posts
```
LinkedIn Filter: Found suggested post via HTML selector <span class="update-components-header__text-view">
LinkedIn Filter: Found suggested post via text match <div>Suggested for you</div>
LinkedIn Filter: Found suggested post via text pattern: suggested for you
```

#### Promoted Posts
```
LinkedIn Filter: Found promoted post via HTML selector <span class="update-components-header__text-view">
LinkedIn Filter: Found promoted post via text match <span>Promoted</span>
```

### Improving Detection

If you notice posts that should be filtered but aren't being caught:

1. **Check Console**: Look for any detection messages
2. **Inspect HTML**: Right-click on the post → "Inspect Element"
3. **Find Indicators**: Look for text or HTML attributes that indicate suggested/promoted content
4. **Report Findings**: Share the HTML structure for improvement

### Common HTML Patterns

#### Suggested Posts
- `<span class="update-components-header__text-view">Suggested</span>`
- Text containing "Suggested for you"
- Text containing "You might like"
- Text containing "Recommended for you"

#### Promoted Posts
- `<span class="update-components-header__text-view">Promoted</span>`
- Text exactly matching "Promoted"

### Testing New Patterns

To test if a new pattern would work:

1. **Find the HTML structure** of the post you want to filter
2. **Look for unique identifiers** (classes, text, attributes)
3. **Test with querySelector**: In console, try:
   ```javascript
   document.querySelector('your-selector-here')
   ```
4. **Check if it matches** the posts you want to filter

### Disabling Debug Messages

The debug console messages are helpful for development but can be removed for production. To disable them:

1. Edit `content-script.js`
2. Remove or comment out the `console.log()` statements
3. Reload the extension

### Performance Impact

The debug messages have minimal performance impact, but for optimal performance in production:
- Remove console.log statements
- The detection logic itself is lightweight and efficient

### Reporting Issues

When reporting detection issues, please include:

1. **Console messages** showing what was detected
2. **HTML structure** of the post (right-click → inspect)
3. **Screenshot** of the post
4. **LinkedIn language/region** settings
5. **Browser version** and extension version

This information helps improve the detection accuracy for all users.

### Advanced Debugging

For developers wanting to understand the detection process:

1. **Set breakpoints** in `content-script.js` at the detection functions
2. **Step through** the `isSuggestedPost()` and `isPromotedPost()` functions
3. **Examine** the `postElement` structure in the debugger
4. **Test different selectors** in the console

The extension uses a multi-layered approach:
1. **Primary detection**: Specific HTML selectors
2. **Secondary detection**: Text pattern matching
3. **Fallback detection**: Broad text search

This ensures maximum compatibility across different LinkedIn layouts and languages.
