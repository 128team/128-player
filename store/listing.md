# Chrome Web Store listing — 128 Player

Copy-paste material for the Developer Dashboard. Keep it in sync with what the
extension actually does: everything here is checkable against the source, and a
reviewer who finds a mismatch will reject the item.

Upload `dist/128-player-<version>-chrome.zip` from `npm run build:zip`.

---

## Store listing tab

### Category

**Entertainment.** The extension is a media player; nothing here is a developer
tool or a productivity aid.

### Language

English (the manifest is English). A Russian listing can be added later as a
localisation — most users of the sites this targets read Russian.

### Short description

Comes from `manifest.description`, so it is already set:

> A custom video player that replaces the default ones on anime sites

### Detailed description

```
128 Player replaces the built-in video player on anime sites with one that
behaves the same everywhere, no matter which host the site happens to use
today.

WHAT IT DOES

• Swaps the site's player for a clean, consistent one
• Quality and playback speed control that stays put between episodes
• Resumes each episode where you left off
• Auto-skip openings, and roll on to the next episode by itself
• Full keyboard control
• Picture-in-picture and fullscreen

KEYBOARD

Space or K   play / pause
← →          seek 5 seconds
↑ ↓          volume
N            jump 90 seconds ahead
Shift + N    next episode
S            skip the current chunk
A            auto-skip on / off
F            fullscreen
P            picture in picture
M            mute
Esc          close the player

HOW IT BEHAVES

Inside a player frame it swaps the video out silently. Anywhere else you drive
it from the toolbar popup, which can open and close the overlay without
reloading the page.

PRIVACY

No accounts, no analytics, no telemetry, no servers. The extension makes no
network requests at all. Your settings and playback positions stay in your own
browser and are never sent anywhere.

OPEN SOURCE

GPL-3.0-or-later. Read every line: https://github.com/128team/128-player
```

### Graphic assets

| Asset | Size | Required |
| --- | --- | --- |
| Store icon | 128×128 | yes, taken from the package |
| Screenshot | 1280×800 | yes, at least one, up to five |
| Small promo tile | 440×280 | optional |
| Marquee promo tile | 1400×560 | optional |

Screenshots worth having, in this order:

1. The player overlay open on a real episode, controls visible
2. The quality/speed menu open
3. The toolbar popup with the overlay switch and the keyboard list

Shoot them at exactly 1280×800: DevTools → device toolbar (Ctrl+Shift+M) →
Responsive → type 1280 × 800 → screenshot from the ⋮ menu. Anything else gets
letterboxed by the store.

---

## Privacy tab

### Single purpose

```
128 Player has one purpose: to replace the built-in video player on video pages
with a single consistent player, so that playback controls, quality, speed,
resume position and keyboard shortcuts work the same way regardless of which
video host the site embeds.
```

### Permission justification — host access to all sites

```
The video this extension replaces is not served by the site the user is
visiting. It is embedded in an iframe from a third-party video host, and sites
rotate between many such hosts — kodik, aniqit, anivod, alloha, allplay,
videocdn, cdnmovies, hdvb, collaps, ashdi, sibnet, rutube, csst.online and
others. These domains change often and cannot be enumerated in the manifest in
advance, and the extension has to run inside whichever frame currently holds
the <video> element in order to replace the player at all.

The access is used for nothing else. The extension looks for a <video> element,
wraps it in its own controls, and leaves the rest of the page untouched. It
reads no page text, no form fields, no cookies and no credentials. It makes no
network requests whatsoever, so nothing about the page ever leaves the browser.
```

### Remote code

**No.** Everything the extension runs ships inside the package. There is no
`eval`, no `new Function`, no injected `<script>` tags, no imported modules and
no remotely hosted code of any kind.

### Data usage

Tick **nothing**. The extension collects no user data under any of the
categories the form lists. Then confirm all three certifications:

- data is not sold to third parties
- data is not used or transferred for purposes unrelated to the single purpose
- data is not used or transferred to determine creditworthiness or for lending

The settings the extension saves (auto-skip flag, preferred quality and speed,
playback position) are written to the visited site's own `localStorage`, never
transmitted, and never reach us or anybody else. They are described in the
privacy policy.

### Privacy policy URL

`PRIVACY.md` at the repository root is the policy. It needs a **publicly
reachable** URL — the repository is private at the moment, so either make it
public or host the text somewhere public:

```
https://github.com/128team/128-player/blob/main/PRIVACY.md
```

---

## After it goes live

Take the store URL and put it into `yummy-grid`'s install link, which currently
points at the raw userscript as a placeholder — `content.js`, look for
`installLink.href`.
