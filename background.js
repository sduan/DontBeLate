const ALARM_NAME = 'checkMeetings';
const CHECK_INTERVAL_MINUTES = 1;

// Default settings
const DEFAULT_OFFSET_SECONDS = 120; // 2 minutes

chrome.runtime.onInstalled.addListener(() => {
  console.log('DontBeLate installed.');
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: CHECK_INTERVAL_MINUTES });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkMeetings();
  } else if (alarm.name.startsWith('open_event_')) {
    // This is a specific event alarm
    const eventId = alarm.name.replace('open_event_', '');
    openEventTab(eventId);
  }
});

async function checkMeetings() {
  try {
    const token = await getAuthToken();
    if (!token) return;

    const settings = await chrome.storage.sync.get({ offsetSeconds: DEFAULT_OFFSET_SECONDS });
    const offsetSeconds = settings.offsetSeconds;

    const events = await fetchUpcomingEvents(token);

    if (events && events.length > 0) {
      processEvents(events, offsetSeconds);
    }
  } catch (err) {
    console.error('Error checking meetings:', err);
  }
}

// ... existing getAuthToken and fetchUpcomingEvents (unchanged) ...

// Helper to actually open the tab
async function openEventTab(eventId) {
  const data = await chrome.storage.local.get(['eventDetails', 'handledEvents']);
  const details = data.eventDetails?.[eventId];
  const handledEvents = data.handledEvents || {};

  if (details && !handledEvents[eventId]) {
    console.log(`Opening meeting: ${details.summary} at ${details.link}`);
    chrome.tabs.create({ url: details.link });

    handledEvents[eventId] = Date.now();
    await chrome.storage.local.set({ handledEvents });

    // Cleanup details
    const allDetails = data.eventDetails;
    delete allDetails[eventId];
    await chrome.storage.local.set({ eventDetails: allDetails });

    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'images/icon128.png',
      title: `Meeting Starting: ${details.summary}`,
      message: 'Opening meeting link...'
    });
  }
}

async function processEvents(events, offsetSeconds) {
  const now = Date.now();
  const storageData = await chrome.storage.local.get(['handledEvents', 'eventDetails']);
  const handledEvents = storageData.handledEvents || {};
  let eventDetails = storageData.eventDetails || {};
  let storageUpdated = false;

  // Cleanup old events
  for (const id in handledEvents) {
    if (handledEvents[id] < now - 24 * 60 * 60 * 1000) {
      delete handledEvents[id];
      storageUpdated = true;
    }
  }

  for (const event of events) {
    if (!event.start || !event.start.dateTime) continue;

    const startTime = new Date(event.start.dateTime).getTime();
    const targetOpenTime = startTime - (offsetSeconds * 1000);
    const timeUntilTarget = targetOpenTime - now;

    // We only care if:
    // 1. It's not already handled
    // 2. We haven't already scheduled it (check if alarm exists? or just overwrite)
    // 3. It's within a reasonable window (e.g. within next 15 minutes)

    if (!handledEvents[event.id]) {
      const meetingLink = getMeetingLink(event);
      if (meetingLink) {

        // Save details needed for opening
        eventDetails[event.id] = {
          link: meetingLink,
          summary: event.summary
        };
        storageUpdated = true;

        if (timeUntilTarget <= 0 && (now - targetOpenTime) < 5 * 60 * 1000) {
          // Target time is in the past (but < 5 mins ago), open immediately
          // But verify we haven't JUST missed it by a second and racing
          openEventTab(event.id);
        } else if (timeUntilTarget > 0 && timeUntilTarget < 15 * 60 * 1000) {
          // Target time is in near future
          // Create/Update alarm
          chrome.alarms.create(`open_event_${event.id}`, { when: targetOpenTime });
          console.log(`Scheduled open for ${event.summary} in ${timeUntilTarget / 1000}s`);
        }
      }
    }
  }

  if (storageUpdated) {
    chrome.storage.local.set({ handledEvents, eventDetails });
  }
}

function getMeetingLink(event) {
  // 1. Google Meet field
  if (event.hangoutLink) return event.hangoutLink;

  // 2. Location field
  if (event.location && isValidMeetingUrl(event.location)) return event.location;

  // 3. Description scan
  if (event.description) {
    const extracted = extractUrl(event.description);
    if (extracted) return extracted;
  }

  return null;
}

function isValidMeetingUrl(url) {
  return /zoom\.us|teams\.microsoft\.com|meet\.google\.com|webex\.com/.test(url);
}

function extractUrl(text) {
  // Simple regex start
  const match = text.match(/(https?:\/\/[^\s]+)/);
  if (match) {
    const url = match[0];
    if (isValidMeetingUrl(url)) return url;
  }
  return null;
}
