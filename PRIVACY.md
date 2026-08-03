# Privacy Policy — 128 Player

_Last updated: 3 August 2026_

## Short version

128 Player collects nothing, sends nothing, and talks to no server. It has no
analytics, no telemetry, no accounts and no third-party services. Everything it
remembers stays in your own browser.

## What the extension stores

The extension saves a few settings so it can behave the same way next time. All
of it is written to the ordinary `localStorage` of the site you are watching on,
the same place the site itself keeps its own settings. Nothing is transmitted
anywhere, and nothing is shared with us or anybody else.

| Key | What it holds |
| --- | --- |
| `ymp-autoskip` | whether auto-skip is switched on |
| `ymp-quality` | the quality you last picked |
| `ymp-speed` | the playback speed you last picked |
| `ymp-autonext` | a short-lived marker used while switching to the next episode, expires after two minutes |
| `ymp-time:…` | your playback position, so an episode resumes where you left it. The key contains the page path of the episode |
| `ymp-tc-cleaned` | a housekeeping flag, cleared when the tab closes |

You can wipe all of it at any time by clearing site data for the site in
question, or by removing the extension.

## What the extension does not do

- No network requests of any kind — no `fetch`, no `XMLHttpRequest`, no
  WebSockets, no tracking pixels
- No remote code: everything that runs is inside the package you installed
- No reading, collecting or transmitting of page content, form input,
  credentials, cookies or browsing history
- No advertising, no profiling, no selling or sharing of anything

## Why the extension asks for access to all sites

The extension replaces the player on whatever page you are watching, so it has
to run there — it is not tied to any particular service. Video is also usually
served inside an iframe by a third-party host, and those hosts change often
enough that they cannot be listed in advance, so it has to be able to run inside
whichever frame currently holds the video. It uses that access for nothing else:
it looks for a `<video>` element and leaves the rest of the page alone.

## Source code

The extension is open source under GPL-3.0-or-later:
<https://github.com/128team/128-player>. Every claim above can be checked
against the code.

## Contact

Questions or concerns: <https://github.com/128team/128-player/issues>
