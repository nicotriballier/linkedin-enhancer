# LinkedIn Content Filter - Chrome Extension

A Chrome extension that enhances your LinkedIn experience by filtering out unwanted content, specifically suggested posts and promoted posts, allowing you to focus on content from your actual network.

## Features

- **Hide Suggested Posts**: Filters out "Suggested for you" posts from users outside your network
- **Hide Promoted Content**: Removes sponsored posts and advertisements
- **Real-time Badge Counter**: Shows the number of hidden posts on the extension icon
- **Hidden Posts List**: Click the extension icon to see detailed list of filtered content
- **Granular Controls**: Toggle filtering options independently
- **Privacy-Focused**: All processing happens locally, no data collection

## Installation

### From Source (Development)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory
5. The extension should now appear in your extensions list

### From Chrome Web Store (Coming Soon)

The extension will be available on the Chrome Web Store once published.

## Usage

### Basic Operation

1. **Automatic Filtering**: Once installed, the extension automatically starts filtering LinkedIn content
2. **Badge Counter**: The extension icon shows the number of posts hidden on the current page
3. **View Hidden Posts**: Click the extension icon to see what content has been filtered

### Extension Popup

The popup interface has two tabs:

#### Hidden Posts Tab
- Lists all posts filtered on the current page
- Shows post author, content preview, and reason for filtering
- Displays timestamp when each post was hidden
- "Clear List" button to reset the current session

#### Settings Tab
- **Master Toggle**: Enable/disable the entire extension
- **Hide Suggested Posts**: Toggle filtering of suggested content
- **Hide Promoted Posts**: Toggle filtering of sponsored content

### Settings

- **Enable/Disable**: Use the master toggle in the popup header
- **Granular Control**: Independently control suggested vs promoted post filtering
- **Persistent Settings**: Your preferences are saved and persist across browser sessions

## How It Works

The extension uses several techniques to identify unwanted content:

### Suggested Posts Detection
- **Primary Method**: Detects the specific HTML structure `<span class="update-components-header__text-view">Suggested</span>`
- **Secondary Method**: Looks for "Suggested for you" text and similar indicators
- Identifies posts from users outside your network
- Detects algorithmic recommendations

### Promoted Content Detection
- **Primary Method**: Detects the specific HTML structure `<span class="update-components-header__text-view">Promoted</span>`
- **Secondary Method**: Looks for exact "Promoted" text in spans and divs
- Identifies sponsored posts and advertisements
- Detects promoted company updates
- Filters paid promotional content

### Performance
- Lightweight and efficient DOM monitoring
- Real-time filtering as you scroll
- Minimal impact on LinkedIn's performance

## Privacy & Security

- **No Data Collection**: The extension doesn't collect or transmit any user data
- **Local Processing**: All filtering happens in your browser
- **Minimal Permissions**: Only requires access to LinkedIn and local storage
- **Open Source**: Code is available for review and audit

## Technical Details

### Architecture
- **Content Script**: Monitors LinkedIn DOM and applies filters
- **Background Script**: Manages badge updates and coordinates data
- **Popup Interface**: Provides user controls and hidden posts list
- **Local Storage**: Persists settings and session data

### Browser Compatibility
- Chrome 88+ (Manifest V3)
- Chromium-based browsers (Edge, Brave, etc.)

## Development

### Project Structure
```
linkedin-enhancer/
├── manifest.json          # Extension configuration
├── content-script.js      # Main filtering logic
├── background.js          # Service worker
├── popup.html/css/js      # User interface
├── storage-utils.js       # Storage management
├── icons/                 # Extension icons
└── README.md             # Documentation
```

### Building
No build process required - the extension runs directly from source files.

### Testing
1. Load the extension in Chrome developer mode
2. Navigate to LinkedIn
3. Verify posts are being filtered
4. Check badge counter updates
5. Test popup functionality

## Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

### Development Setup
1. Fork the repository
2. Make your changes
3. Test thoroughly on LinkedIn
4. Submit a pull request

## Built With ❤️ Using Augment Code

This extension was built with ❤️ using [Augment Code](https://augmentcode.com).

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2024 LinkedIn Content Filter

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Support

If you encounter issues or have questions:
1. Check the GitHub issues page
2. Create a new issue with detailed information
3. Include browser version and extension version

## Changelog

### Version 1.0.0
- Initial release
- Basic suggested and promoted post filtering
- Badge counter functionality
- Hidden posts list in popup
- Settings panel with granular controls

## Roadmap

Future enhancements may include:
- Advanced filtering based on keywords/topics
- Support for other social platforms
- Analytics dashboard for filtered content
- Community-driven filter rules
- Export/import settings functionality
