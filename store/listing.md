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

English at the moment, matching the manifest. Worth reconsidering: the sites
this is used on are mostly Russian-speaking, and a Russian listing would be
found more easily by the people who actually want it.

### Short description

Comes from `manifest.description`, so it is set by the package and read-only in
the dashboard. Changing it means editing `manifest.base.json`, rebuilding and
uploading the zip again.

> One consistent video player for every site — same controls, speed, quality and
> resume position wherever you watch

### Detailed description

```
Every site embeds its video from a different place, and every one of those
players behaves differently — different controls, different shortcuts, its own
idea of what quality you wanted, and no memory of where you stopped watching.

128 Player replaces whichever player the page is using with one that always
works the same way.

WHAT IT DOES

• Replaces the player on any site, with any embedded video host
• Quality and playback speed that stay where you put them
• Resumes each video where you left off
• Auto-skip, and rolling on to the next episode by itself on sites that have one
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

Inside a video frame it swaps the player out on its own. Anywhere else you drive
it from the toolbar popup, which opens and closes the player without reloading
the page.

PRIVACY

No accounts, no analytics, no telemetry, no servers. The extension makes no
network requests at all. Your settings and playback positions stay in your own
browser and are never sent anywhere.

OPEN SOURCE

GPL-3.0-or-later. Read every line: https://github.com/128team/128-player
```

### Graphic assets

Ready-made files live in
[128team/assets](https://github.com/128team/assets/tree/main/store/128-player).

| Asset | Size | Required | File |
| --- | --- | --- | --- |
| Store icon | 128×128 | yes | `store-icon-128.png` |
| Screenshot | 1280×800 | yes, 1–5 | `screenshot-1-popup-1280x800.png` |
| Small promo tile | 440×280 | no | `promo-small-440x280.png` |
| Marquee promo tile | 1400×560 | no | `promo-marquee-1400x560.png` |

The store icon is 96×96 of artwork inside a 128×128 canvas with 16px of
transparent padding a side — the package icons, which bleed to the edges, do not
satisfy this.

Screenshots still worth adding, shot from real use:

1. The player open on a video, controls visible
2. The quality/speed menu open
3. The same player on a completely different site, to make the point

Shoot at exactly 1280×800: DevTools → device toolbar (Ctrl+Shift+M) →
Responsive → 1280 × 800 → screenshot from the ⋮ menu.

### Additional fields

| Field | Value |
| --- | --- |
| Official URL | None |
| Homepage URL | `https://github.com/128team/128-player` |
| Support URL | `https://github.com/128team/128-player/issues` |
| Mature content | off |

---

## Privacy tab

### Single purpose

```
128 Player has one purpose: to replace the video player embedded in a web page
with a single consistent player, so that controls, quality, playback speed,
resume position and keyboard shortcuts work the same way on every site and with
every video host.
```

### Permission justification — host access to all sites

```
The extension replaces the video player on the page the user is watching, so it
has to run on the page the user chose to watch on. There is no set of sites to
narrow this down to: the extension is not tied to any particular service, and
the whole point is that it behaves the same everywhere.

It also has to run in subframes. Video is very often not served by the site
itself but embedded in an iframe from a third-party host — kodik, alloha,
videocdn, cdnmovies, hdvb, collaps, ashdi, sibnet, rutube, VK Video, Dzen and
many others. Sites rotate between these hosts and new ones appear, so their
domains cannot be listed in the manifest in advance. The player can only be
replaced from inside whichever frame currently holds the <video> element.

The access is used for nothing else. The extension looks for a <video> element,
wraps it in its own controls, and leaves the rest of the page untouched. It
reads no page text, no form fields, no cookies and no credentials. It makes no
network requests whatsoever, so nothing about any page ever leaves the browser.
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
transmitted, and never reach us or anybody else. They are listed in the privacy
policy.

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
