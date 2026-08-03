//  The popup: version, tab status, an overlay switch and a keyboard cheat sheet.
//
//  content.js runs in world "MAIN" and can't reach chrome.* at all, so the popup
//  never talks to it directly. Everything below goes through bridge.js, which
//  sits in the isolated world and relays commands as postMessage.
//
//  Status comes from asking the page, not from matching the tab's URL against
//  the manifest. Reading tab.url needs a permission, and even then it only tells
//  you the pattern matched — not that the script actually came up. If the bridge
//  answers, it is running. If it doesn't, it isn't.
//
//  The switch exists because closing the overlay can leave you with nothing to
//  click: the in-page button is hidden by this extension in favour of the popup.

const api = globalThis.browser ?? globalThis.chrome;

document.getElementById("version").textContent = "v" + api.runtime.getManifest().version;

const box = document.getElementById("status");
const text = document.getElementById("status-text");
const toggle = document.getElementById("player-toggle");
const toggleDesc = document.getElementById("toggle-desc");

const CLOSED_HINT = "Closed — switch on to open";
const OPEN_HINT = "Open — switch off to close";
// activatePlayer() waits for a playable video rather than forcing one, so "on"
// does not always mean "on screen right now"
const WAITING_HINT = "Waiting for a video — press play on the page";

function setToggle(enabled, checked, desc) {
  toggle.disabled = !enabled;
  toggle.checked = checked;
  toggleDesc.textContent = desc;
}

function ask(tabId, message) {
  return new Promise(function (resolve) {
    api.tabs.sendMessage(tabId, message, function (res) {
      resolve(api.runtime.lastError ? null : res);
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The overlay does not appear the instant the command lands. Asking once right
// after sending it gets the old answer back, and flipping the switch to match
// made it bounce — which read as "you have to click it twice". So give it a
// moment, and never move the switch away from where the user put it.
async function settle(tabId, desired, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const status = await ask(tabId, { type: "ym-status" });
    if (!status) return null;
    if (status.open === desired || Date.now() > deadline) return status.open;
    await sleep(250);
  }
}

api.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
  const tab = tabs && tabs[0];
  if (!tab) {
    text.textContent = "No active tab";
    setToggle(false, false, "Not available here");
    return;
  }

  const status = await ask(tab.id, { type: "ym-status" });

  if (!status) {
    // either the page is off-limits for extensions, or it was already open when
    // the extension got installed or reloaded
    box.classList.remove("on");
    text.textContent = "Not running on this tab";
    setToggle(false, false, "Reload the page, then try again");
    return;
  }

  box.classList.add("on");
  text.textContent = "Running on this tab";
  setToggle(true, status.open, status.open ? OPEN_HINT : CLOSED_HINT);

  toggle.addEventListener("change", async function () {
    const wantOpen = toggle.checked;
    setToggle(false, wantOpen, wantOpen ? "Opening…" : "Closing…");

    await ask(tab.id, { type: wantOpen ? "ym-open" : "ym-close" });
    const open = await settle(tab.id, wantOpen, 2500);

    if (open === null) {
      setToggle(false, wantOpen, "Page stopped responding — reload it");
      return;
    }
    // the switch stays where the user left it; only the caption tells the truth
    setToggle(true, wantOpen, open ? OPEN_HINT : wantOpen ? WAITING_HINT : CLOSED_HINT);
  });
});
