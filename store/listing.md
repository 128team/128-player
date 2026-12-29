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

**Russian.** The player's own on-page interface is Russian, the sites it is used
on are Russian-speaking, and a Russian listing is what those users will actually
find. The reviewer-facing fields on the Privacy tab stay English on purpose —
they are read by Google, not by users.

Browser-language switching is perfectly doable later, but not through `_locales`:
`content.js` runs in world MAIN with no access to `chrome.i18n`, so the player's
own strings would need a small dictionary keyed off `navigator.language`. That
also keeps it working in Tampermonkey. Roughly 20 strings here, 20 in the grid.

### Short description

Comes from `manifest.description`, so it is set by the package and read-only in
the dashboard. Changing it means editing `manifest.base.json`, rebuilding and
uploading the zip again.

> Единый видеоплеер для любого сайта: одни и те же управление, скорость,
> качество и продолжение с места остановки

### Detailed description

```
Каждый сайт встраивает видео откуда попало, и каждый такой плеер ведёт себя
по-своему: своё управление, свои горячие клавиши, своё представление о том,
какое качество вам нужно, и полное безразличие к тому, где вы остановились.

128 Player подменяет плеер страницы на один и тот же — который везде работает
одинаково.

ЧТО УМЕЕТ

• Подменяет плеер на любом сайте, с любым встроенным видеохостингом
• Качество и скорость, которые остаются там, где вы их поставили
• Продолжает с того места, где вы остановились
• Автопропуск и переход к следующей серии сам, где такое есть
• Вырезает рекламу в плеерах Kodik, CVH и Alloha, выключается в окошке расширения
• Полное управление с клавиатуры
• Картинка в картинке и полный экран

ГОРЯЧИЕ КЛАВИШИ

Space или K   пауза / воспроизведение
← →           перемотка на 5 секунд
↑ ↓           громкость
N             вперёд на 90 секунд
Shift + N     следующая серия
S             пропустить фрагмент
A             автопропуск вкл / выкл
F             на весь экран
P             картинка в картинке
M             звук вкл / выкл
Esc           закрыть плеер

КАК СЕБЯ ВЕДЁТ

Внутри плеера-iframe подменяет его сам. На обычной странице открывается из
кнопки на панели браузера — перезагружать страницу не нужно.

ПРИВАТНОСТЬ

Ни аккаунтов, ни аналитики, ни телеметрии, ни серверов. Расширение не делает
вообще ни одного сетевого запроса. Ваши настройки и позиции воспроизведения
остаются в вашем браузере и никуда не отправляются.

ОТКРЫТЫЙ КОД

GPL-3.0-or-later. Читайте каждую строку: https://github.com/128team/128-player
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

_Оба поля на вкладке ограничены 1000 символами._

```
The extension replaces the video player on whatever page the user is watching,
so it has to run there. It is not tied to any service — the whole point is that
it behaves identically everywhere — so there is no narrower set of sites to
declare.

It must also run in subframes. Video is usually served not by the site itself
but from a third-party host inside an iframe: kodik, alloha, videocdn, hdvb,
collaps, ashdi, sibnet, rutube, VK Video, Dzen and others. Sites rotate between
them and new ones appear, so those domains cannot be listed in the manifest in
advance. The player can only be replaced from inside the frame that holds the
<video> element.

The access is used for nothing else. The extension finds a <video>, wraps it in
its own controls and leaves the page alone. It reads no page text, form fields,
cookies or credentials, and makes no network requests at all, so nothing about
any page ever leaves the browser.
```

### Permission justification — declarativeNetRequest

```
Video ads inside the embedded player are part of what makes every player behave
differently: they cover the controls, reset the position and restart the episode.
The extension ships one static ruleset (rules/ads.json) that blocks requests to a
fixed list of ad networks. Every rule is limited by initiatorDomains to the pages
of known video players, so nothing is blocked on any other site. There are no
dynamic or remote rules, and the extension never sees the requests themselves.
The user can turn the ruleset off in the popup.
```

Adding a permission is a change the browser may show to people who already have
the extension. Before the first upload with it, install the published version,
update it from the zip and look at what Chrome says: if it disables the extension
until the person agrees, that is a decision to make on purpose.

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

---

## Submission log

| | |
| --- | --- |
| Item ID | `eddkpbggfpfcdojidnhpijicnkhnflaf` |
| Store URL | `https://chromewebstore.google.com/detail/eddkpbggfpfcdojidnhpijicnkhnflaf` — redirects to the canonical slug once live |
| First submitted | 3 August 2026, version 0.3.1 |

Every update goes through review again, but the published version keeps serving
users while it does, and survives a rejection untouched. The version number has
to increase each time — the builder validates the format, not the ordering.

Urgent fixes reach Tampermonkey users the moment tm_scripts is pushed, with no
review in the way. That is the whole point of keeping content.js identical
between the two.
