# DontBeLate

A Chrome extension that automatically opens Google Calendar meeting links (Google Meet, Zoom, Teams) in a new tab a few minutes before they start.

## Setup Instructions

### 1. Google Cloud Project Setup (Required)
Since this extension uses the Google Calendar API, you (the developer) need to set up a Google Cloud Project to generate an OAuth Client ID.

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the **Google Calendar API** for that project.
4. Go to **APIs & Services** > **OAuth consent screen**.
    - User Type: **External**.
    - Fill in required fields (App name, support email).
    - **IMPORTANT**: Under **Test users**, click **Add Users** and enter your Google email address (e.g., `xdduanapp@gmail.com`).
    - Save and Continue.
5. Go to **Credentials** > **Create Credentials** > **OAuth client ID**.
6. Application type: **Chrome Extension**.
7. You will need the Extension ID from Chrome.
    - Load the extension first (see below) to get the ID.
    - Or use a placeholder ID if you haven't loaded it yet (you can update it later).
8. Copy the **Client ID**.

### 2. Configure Manifest
1. Open `manifest.json` in this project.
2. Replace `<YOUR_CLIENT_ID>` with the Client ID you generated in step 1.
3. Save the file.

### 3. Install in Chrome
1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `DontBeLate` folder.
5. Note the "ID" of the extension. If you haven't configured the OAuth client with this ID yet, go back to Google Cloud Console, edit your credential, and add this Item ID.

## Usage
1. Click the **DontBeLate** icon in the Chrome toolbar.
2. Click **Connect Calendar** and authorize with your Google account.
3. The extension is now running in the background!
4. By default, it will open meeting links **2 minutes** before the start time.
5. You can change this offset in the popup menu.

## Troubleshooting
- **Auth Error**: Ensure your Google Cloud OAuth client is configured with the correct Extension ID from `chrome://extensions`.
- **Not opening**: Check if the meeting has a valid video link (Google Meet, Zoom, Teams).
