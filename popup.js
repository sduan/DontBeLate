document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('connect-btn').addEventListener('click', authorize);
document.getElementById('save-btn').addEventListener('click', saveOptions);

function restoreOptions() {
    chrome.storage.sync.get({ offsetSeconds: 120 }, (items) => {
        document.getElementById('offsetSeconds').value = items.offsetSeconds;
    });

    // Check if we have a token
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (chrome.runtime.lastError || !token) {
            showAuthSection();
        } else {
            showMainSection();
            checkStatus();
        }
    });
}

function authorize() {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
            alert('Authentication failed: ' + chrome.runtime.lastError.message);
        } else {
            showMainSection();
            checkStatus();
        }
    });
}

function saveOptions() {
    const offsetSeconds = document.getElementById('offsetSeconds').value;
    chrome.storage.sync.set({ offsetSeconds: parseInt(offsetSeconds) }, () => {
        const btn = document.getElementById('save-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Saved!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 1500);
    });
}

function showAuthSection() {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('main-section').classList.add('hidden');
}

function showMainSection() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('main-section').classList.remove('hidden');
}

function checkStatus() {
    // Simple message for now, ideally we'd message background.js
    document.getElementById('status-text').textContent = 'Active. Background service is monitoring your calendar.';
}
