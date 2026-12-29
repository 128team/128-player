# 128 Player

Replaces the video player on whatever page you are watching with a single
consistent one. Quality and speed that stay put, resume where you left off,
auto-skip, next-episode navigation, ads cut out of the players it knows, and full
keyboard control — the same on every site, whichever player the site happens to
embed.

Browser extension for Chrome, Edge, Firefox and Safari. The same feature also
exists as a Tampermonkey userscript in
[128team/tm_scripts](https://github.com/128team/tm_scripts).

Plays nicely with [YummyAnime Grid View](https://github.com/128team/yummy-grid):
the grid finds this player over a ping/pong handshake and drives it from its own
menu. Neither needs the other.

## Layout

```
content.js            the script that runs on the page (world MAIN)
bridge.js             popup ↔ page relay (world ISOLATED)
manifest.base.json    name, description, per-browser bits
popup.html/css/js     toolbar popup
tools/                the builder and its tests
dist/                 build output, not committed
```

## Building

```powershell
npm run build          # every browser → dist/<browser>/
npm run build:zip      # same, plus zips for the stores
npm test               # builder and player tests
```

More surgically:

```powershell
node tools/build-extension.mjs --target chrome
node tools/build-extension.mjs --target firefox,safari --zip
```

### The manifest comes from the script

`content.js` keeps its `==UserScript==` header, and `matches`, `run_at`,
`all_frames` and `version` are all derived from it. Bump `@version` in the script
and the manifest follows on its own — there's no second copy of that information
to forget about.

The build refuses to produce anything if the script asks for a real `@grant`,
carries a `@version` no store will accept, or uses a `@match` pattern that
Tampermonkey tolerates but browsers don't.

### world: "MAIN"

The script runs in `world: "MAIN"` — the page's own context, exactly like
Tampermonkey does with `@grant none`. The flip side is that `chrome.*` is
unreachable from `content.js`, same deal as `GM_*` under `@grant none`.

Anything that needs `chrome.*` lives in `bridge.js`, a second content script in
the ISOLATED world. It shares the DOM with the page and relays popup commands
into the same `postMessage` protocol the player already speaks, so `content.js`
stays untouched and identical to the userscript.

The bridge also hides the in-page «128 Player» button: the popup does the same
job and is reachable even when that button never got created. In the userscript
the button stays, because there it is the only way to open the player.

Note the bridge deliberately avoids `ym-player-ping` for status — that message
flips the player into managed mode and hides its button. Opening a popup must not
change what the page looks like.

### Permissions

One: `declarativeNetRequest`, for the ad rules below. It lets the browser refuse
requests by a list shipped in the package; the extension itself never sees a
request. The popup asks the page whether the script is running instead of reading
the tab's URL, which would need another permission and would only prove the
pattern matched anyway.

### Ads

The list of ad hosts sits in `content.js`, between the `==AdHosts==` marks, and
it is the only copy:

- in the extension the builder turns it into `rules/ads.json` and the browser does
  the blocking. The rules apply only to requests made by the players' own pages
  (`__build.adblock.initiators` in `manifest.base.json`), not to the whole web. The
  switch is in the popup;
- in the userscript there is no such API, so the script refuses `XMLHttpRequest`,
  `fetch`, `<script>` and `<iframe>` requests to those hosts itself, inside frames
  only. It starts after the page's own scripts, so it is the weaker of the two. The
  switch is in the player's settings menu;
- a host app may do its own filtering and take the list from the file.

Nothing is faked: a player that notices and refuses to play gets its ads back the
moment the switch is off. When an ad does play next to the episode, the overlay
steps aside so that the ad's own buttons stay reachable.

To add a host, put it into the list in alphabetical order; `ya.ru/ads/` style
entries limit it to a path. `npm test` checks the rest.

### Icons

The logo lives in [128team/assets](https://github.com/128team/assets), so it
doesn't breed a copy in every project. The builder looks in the neighbouring
`../assets` clone first, then a local cache, then jsDelivr — a fresh checkout
builds either way, and no binaries are committed here.

## Talking to the player

The page that holds the frame talks to it with `postMessage`. Commands are accepted
from the parent chain only, and are passed on to frames nested deeper (CVH keeps its
video one level down).

| Message | Direction | Meaning |
| --- | --- | --- |
| `ym-player-ready` | up | the script has started in a frame; answer with a ping |
| `ym-player-ping` / `ym-player-pong` | down / up | managed mode: it no longer opens by itself |
| `ym-open-player`, `ym-close-player` | down | open or close the overlay |
| `ym-player-opened`, `ym-player-closed` | up | `closed` means the person closed it, nothing else |
| `ym-next-episode` | up | wants the next episode; the overlay is already gone, no `closed` is sent |
| `ym-player-fullscreen` | up | sent only when the host owns full screen (`full` below) |
| `{ type: "ym-player-config", … }` | down | everything the host knows about the episode |

Config fields, all optional:

| Field | Meaning |
| --- | --- |
| `lang` | `"ru"` (default) or `"en"` |
| `skips` | `[{ kind: "opening" \| "ending", start, end }]` in seconds, wins over what the player's URL says |
| `next` | `false` hides the button; `true` promises to replace the frame, so the overlay stays until then |
| `full` | a boolean means the host owns full screen: the button asks, this field draws the state |
| `startAt` | second to start from, used once |
| `resume` | `false`: the host remembers the position, own storage stays silent |
| `place` | key for the stored position, when the frame's own URL says nothing |
| `autoplay` | press play for the person |
| `adblock` | `true` / `false` switch the filter, `"host"` means the host filters ads itself |
| `speed` | `false` hides the speed section |

### As a library

Where a script cannot be put inside a foreign frame (a phone, a plain web page), the
same player can lie on top of it. Set `window.__player128 = { library: true }`
before loading `content.js`; it then does nothing on its own and leaves `mount` in
that object:

```js
const view = window.__player128.mount(media, {
  stage, // positioned element to cover
  lang, skips, next, full, speed, // same as in the config
  onClose, onNext, onFullscreen,
});
view.away(true); // step aside, there is an ad below
view.update({ next: false });
view.close(true);
```

`media` is anything that looks like a media element: `currentTime`, `duration`,
`paused`, `play()`, `pause()`, `volume`, `muted`, `playbackRate`, `buffered` and the
usual events. Quality is not available this way.

## Minimum browser versions

Dictated entirely by `content_scripts.world` support:

| Browser | Minimum | Why |
| --- | --- | --- |
| Chrome | 111 | `world: "MAIN"` in the manifest |
| Edge | 111 | same engine |
| Firefox | 128 | pinned via `strict_min_version` |
| Safari / iOS | 18 | `world` landed in Safari 18 |

## Loading unpacked (development)

**Chrome / Edge** — `chrome://extensions` → Developer mode → Load unpacked →
pick `dist/chrome`. After rebuilding, hit Reload on the extension **and** reload
the page: the bridge only attaches when a page loads.

**Firefox** — `about:debugging#/runtime/this-firefox` → Load Temporary Add-on →
pick `dist/firefox/manifest.json`. Temporary means temporary: it dies on restart.

**Safari** (needs macOS + Xcode):

```bash
xcrun safari-web-extension-converter dist/safari
```

Then build the generated project in Xcode and enable it in Safari → Settings →
Extensions. For development you also need "Allow unsigned extensions" in the
Develop menu.

## Publishing

| Store | Cost | Gotchas |
| --- | --- | --- |
| Chrome Web Store | $5 once | asks for all sites — expect a slower review |
| Edge Add-ons | free | takes the exact same build as Chrome |
| Firefox AMO | free | needs `gecko.id`, already in `manifest.base.json` |
| Safari | $99/year | App Store only, macOS required |

Upload the zips from `npm run build:zip`.

### About the permissions warning

The script is `@match *://*/*`, so the extension asks for access to every site.
That's an honest reflection of how it works: the player lives inside some random
balancer's iframe, and there's no way to enumerate those domains up front.

If a store review gets stuck on it, the escape hatch is switching to
`optional_host_permissions` and enabling sites from the popup. That would stop
being 1:1 with the userscript, which is why it isn't the default.

## Bugs & Suggestions

Open an [Issue](https://github.com/128team/128-player/issues).

## License

[GPL-3.0-or-later](LICENSE). Fork it, change it, ship it — but a fork has to stay
open under the same licence. No closed, rebadged paid clones.

Earlier releases went out under MIT and stay MIT: a licence change only binds
what comes after it.

The names "128team", "128 Player", "YummyAnime Grid View" and the logo are not
covered by the code licence. Call your fork something else.
