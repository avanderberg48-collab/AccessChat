# AccessChat - Installation & Setup Guide

## Online Access (Recommended)

The easiest way to use AccessChat is through the live online version:

**https://3000-ib8nezwg6t5lz4whrvgk0-77984014.manusvm.computer**

No installation required - just open the link in your web browser!

## Local Installation

If you want to run AccessChat locally on your computer, follow these steps:

### Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (version 14 or higher) - Download from https://nodejs.org/
- **npm** (comes with Node.js)
- A modern web browser (Chrome, Firefox, Safari, or Edge)

### Step 1: Download the Application

Download the AccessChat application files to your computer. You can either:

1. Clone from a repository (if available)
2. Download the ZIP file and extract it
3. Copy all files to a folder on your computer

### Step 2: Navigate to the Application Folder

Open a terminal or command prompt and navigate to the AccessChat folder:

```bash
cd path/to/blind_chat_app
```

### Step 3: Install Dependencies

Install the required Node.js packages:

```bash
npm install
```

This will install Express.js and other dependencies listed in `package.json`.

### Step 4: Start the Server

Start the application server:

```bash
npm start
```

Or manually:

```bash
node server.js
```

You should see a message like:
```
AccessChat server running on http://localhost:3000
Press Ctrl+C to stop the server
```

### Step 5: Open in Browser

Open your web browser and go to:

```
http://localhost:3000
```

The AccessChat application should now be running locally!

## Usage

### First Time Setup

1. **Create an Account**
   - Click "Register here" on the login screen
   - Enter your name, email, and password
   - Click "Register"

2. **Login**
   - Enter your email and password
   - Click "Login"

3. **Start Chatting**
   - Add contacts from the "Contacts" section
   - Find users in the "Find Users" section
   - Send messages in the "Messages" section

### Demo Accounts

For testing purposes, you can use these demo accounts:

| Email | Password |
|-------|----------|
| alice@example.com | password123 |
| bob@example.com | password123 |
| carol@example.com | password123 |
| david@example.com | password123 |
| emma@example.com | password123 |

## Accessibility Features

### Enabling Text-to-Speech

1. Click the **Accessibility** button (bottom-left)
2. Check "Text-to-Speech"
3. Messages will now be read aloud

### Using Keyboard Navigation

- Press `Tab` to navigate between elements
- Press `Enter` to activate buttons
- Press `Escape` to close dialogs
- Use `Alt + H` to see all keyboard shortcuts

### Adjusting Font Size

1. Click the **Accessibility** button
2. Use the "Font Size" slider
3. Adjust from 12px to 24px

### Enabling High Contrast Mode

1. Click the **Accessibility** button
2. Check "High Contrast Mode"
3. The interface will switch to high contrast colors

## File Structure

```
blind_chat_app/
├── index.html              # Main HTML file
├── css/
│   ├── styles.css         # Main stylesheet
│   └── accessibility.css  # Accessibility styles
├── js/
│   ├── app.js            # Main application controller
│   ├── auth.js           # Authentication module
│   ├── chat.js           # Chat messaging module
│   ├── contacts.js       # Contact management module
│   ├── users.js          # User discovery module
│   ├── accessibility.js  # Accessibility features
│   └── storage.js        # Local storage management
├── server.js             # Express.js server
├── package.json          # Node.js dependencies
├── README.md             # User documentation
└── SETUP.md              # This file
```

## Troubleshooting

### Port Already in Use

If you get an error that port 3000 is already in use, you can change it:

```bash
PORT=3001 node server.js
```

Then access the application at `http://localhost:3001`

### Dependencies Not Installing

If `npm install` fails:

1. Delete the `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

### Application Not Loading

1. Make sure the server is running (you should see the "running on" message)
2. Check that you're accessing the correct URL (http://localhost:3000)
3. Try refreshing the page (Ctrl+R or Cmd+R)
4. Clear browser cache and try again

### Accessibility Features Not Working

1. Make sure your browser supports the features you're using
2. Check that JavaScript is enabled in your browser
3. Try a different browser to test
4. Clear browser cache and local storage

## Performance Tips

### For Better Performance

1. **Clear Browser Cache**: Regularly clear your browser cache
2. **Close Unused Tabs**: Close other browser tabs to free up memory
3. **Update Browser**: Keep your browser updated to the latest version
4. **Disable Extensions**: Some browser extensions may interfere with the app

### For Better Accessibility

1. **Use Latest Screen Reader**: Update your screen reader software
2. **Enable JavaScript**: Make sure JavaScript is enabled
3. **Use Keyboard Navigation**: Keyboard navigation is faster than mouse
4. **Adjust Font Size**: Use appropriate font size for your needs

## Data Privacy

### Local Storage

- All your data is stored locally in your browser
- No data is sent to external servers
- Your messages and contacts are private
- Clearing browser data will delete all stored information

### Backup Your Data

To backup your data:

1. Go to Settings (user menu)
2. Click "Export Data"
3. Save the JSON file to your computer

To restore your data:

1. Go to Settings
2. Click "Import Data"
3. Select your backup JSON file

## Advanced Configuration

### Environment Variables

You can set these environment variables when running the server:

```bash
PORT=3001              # Change the port (default: 3000)
NODE_ENV=production    # Set to production mode
```

Example:

```bash
PORT=3001 NODE_ENV=production node server.js
```

### Running in the Background

To run the server in the background on Linux/Mac:

```bash
nohup node server.js > server.log 2>&1 &
```

To stop the server:

```bash
pkill -f "node server.js"
```

## Browser Extensions

Some browser extensions may interfere with AccessChat. If you experience issues:

1. Disable all extensions
2. Test the application
3. Re-enable extensions one by one to find the problematic one

## Getting Help

If you need help:

1. Check the **Keyboard Help** (Alt+H) in the application
2. Review the **Accessibility Settings** (Accessibility button)
3. Check the **README.md** file for feature documentation
4. Try accessing the online version to compare behavior

## System Requirements

| Component | Requirement |
|-----------|-------------|
| **Operating System** | Windows, macOS, Linux |
| **Node.js** | Version 14 or higher |
| **RAM** | 512 MB minimum |
| **Disk Space** | 100 MB for installation |
| **Browser** | Chrome, Firefox, Safari, Edge |
| **Internet** | Required for online version only |

## Updates

To update AccessChat:

1. Download the latest version
2. Replace the files in your installation folder
3. Run `npm install` to update dependencies
4. Restart the server

## Uninstallation

To uninstall AccessChat:

1. Stop the server (Ctrl+C)
2. Delete the application folder
3. No additional cleanup required

---

**Last Updated**: October 2025

**Version**: 1.0.0

For the latest information, visit the application or check the README.md file.

