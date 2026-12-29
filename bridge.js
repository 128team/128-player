//  Bridge between the popup and the player.
//
//  content.js runs in world MAIN, where chrome.* simply does not exist — same
//  deal as GM_* under @grant none. So the popup cannot talk to it directly.
//  This script lives in the isolated world (chrome.* available), shares the same
//  DOM, and translates popup commands into the very postMessage protocol the
//  player already speaks. Not a single line of content.js had to change.
//
//  Why this exists at all: close the overlay on some random site and the FAB
//  only comes back if the top page ever managed to create one. When the player
//  auto-swapped itself inside an iframe that the top page never recognised,
//  there is nothing left to click and you are stuck reloading the page.

const api = globalThis.browser ?? globalThis.chrome;

// The in-page «128 Player» button is redundant here — the toolbar popup does the
// same job and is reachable even when the button never got created. Hiding it
// from the extension side keeps content.js identical to the userscript, where
// the button is the only way to open the player at all.
// !important beats the inline style closeP() puts back on it.
const hideFab = document.createElement("style");
hideFab.textContent = "#ym-p-fab{display:none!important;}";
(document.head || document.documentElement).appendChild(hideFab);

// the overlay may live inside a cross-origin iframe, which we cannot inspect —
// but it announces itself upward, so we listen
let iframeOverlayOpen = false;

window.addEventListener("message", function (e) {
  // our own window's messages tell us nothing new — the DOM check below is
  // authoritative for this document, and trusting them would leave the flag
  // stuck on (a top-level overlay reports "opened" but never "closed")
  if (e.source === window) return;
  if (e.data === "ym-player-opened") iframeOverlayOpen = true;
  else if (e.data === "ym-player-closed") iframeOverlayOpen = false;
  // переход на следующую серию тоже убирает плеер, только «closed» он при этом не говорит
  else if (e.data === "ym-next-episode") iframeOverlayOpen = false;
  // рамка проснулась. рекламу в расширении режет браузер по нашим правилам, а выключатель лежит в
  // окошке. фильтр и выключатель внутри плеера тогда лишние: два рубильника на одну лампочку
  else if (e.data === "ym-player-ready" && e.source && e.source.top === window) {
    e.source.postMessage({ type: "ym-player-config", adblock: "host" }, "*");
  }
});

// A frame that reported "opened" and then got replaced or navigated away (next
// episode, for one) never gets to report "closed", which would leave the flag
// stuck on and the popup switch lying about it. Any change to the frames on the
// page means whatever announced itself is gone.
new MutationObserver(function (mutations) {
  for (const m of mutations) {
    if (m.type === "attributes") {
      iframeOverlayOpen = false;
      return;
    }
    for (const nodes of [m.addedNodes, m.removedNodes]) {
      for (const n of nodes) {
        if (
          n.nodeName === "IFRAME" ||
          (n.querySelector && n.querySelector("iframe"))
        ) {
          iframeOverlayOpen = false;
          return;
        }
      }
    }
  }
}).observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["src"],
});

const isOpen = () =>
  !!document.getElementById("ym-player") || iframeOverlayOpen;

// Commands go both to ourselves and to every child iframe. The player only
// accepts them from a parent window, and on a top-level page window.parent is
// the window itself — so posting to yourself passes the check.
//
// Deliberately NOT using ym-player-ping for status: that one flips the player
// into managed mode and hides its FAB. Merely opening the popup must not do that.
function broadcast(message) {
  try {
    window.postMessage(message, "*");
  } catch (e) {}
  document.querySelectorAll("iframe").forEach(function (frame) {
    try {
      frame.contentWindow.postMessage(message, "*");
    } catch (e) {}
  });
}

api.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg) return;
  switch (msg.type) {
    case "ym-status":
      reply({ injected: true, open: isOpen() });
      return true;
    case "ym-open":
      broadcast("ym-open-player");
      reply({ ok: true });
      return true;
    case "ym-close":
      broadcast("ym-close-player");
      reply({ ok: true });
      return true;
  }
});
