//  Tests for content.js itself. Run: npm test
//
//  страницу тут изображают заглушки: зависимостей в репозитории нет, и ради тестов заводить их
//  незачем. проверяем то, что ломается молча: кому плеер верит, что передает дальше и что режет

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { parseAdHosts, buildAdRules, buildManifest, parseUserscriptMeta } from "./build-extension.mjs";

const SOURCE = readFileSync(new URL("../content.js", import.meta.url), "utf8");

function memory(start = {}) {
  const kept = new Map(Object.entries(start));
  return {
    get length() {
      return kept.size;
    },
    key: (i) => [...kept.keys()][i] ?? null,
    getItem: (k) => kept.get(k) ?? null,
    setItem: (k, v) => void kept.set(k, String(v)),
    removeItem: (k) => void kept.delete(k),
    all: () => Object.fromEntries(kept),
  };
}

//  чужое окно: помнит, что ему сказали
function pane(name, extra = {}) {
  const heard = [];
  return { name, heard, postMessage: (what) => heard.push(what), ...extra };
}

//  запускает content.js. frame: "page" это сама страница, "inner" рамка, "deep" рамка в рамке
function run({ frame = "inner", href = "https://player.example/video/1", storage = {}, note } = {}) {
  const top = pane("top");
  const middle = pane("middle");
  const listeners = [];
  const opened = [];
  const local = memory(storage);
  class XMLHttpRequest {
    open(method, address) {
      opened.push(address);
    }
  }
  class HTMLScriptElement {
    set src(address) {
      opened.push(address);
    }
    get src() {
      return "";
    }
  }
  class HTMLIFrameElement extends Object {
    set src(address) {
      opened.push(address);
    }
    get src() {
      return "";
    }
  }
  const window = {
    XMLHttpRequest,
    HTMLScriptElement,
    HTMLIFrameElement,
    CSSStyleSheet: class {
      replaceSync() {}
    },
    URL,
    URLSearchParams,
    console: { log() {} },
    location: new URL(href),
    localStorage: local,
    sessionStorage: memory(),
    navigator: { userAgent: "", platform: "", maxTouchPoints: 0 },
    document: {
      referrer: "",
      adoptedStyleSheets: [],
      body: {},
      documentElement: { classList: { toggle() {} } },
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {},
      removeEventListener() {},
    },
    fetch: (address) => {
      opened.push(typeof address === "string" ? address : address.url);
      return Promise.resolve();
    },
    setTimeout: () => 0,
    setInterval: () => 0,
    clearTimeout() {},
    clearInterval() {},
    addEventListener: (kind, act) => kind === "message" && listeners.push(act),
  };
  window.window = window;
  window.top = frame === "page" ? window : top;
  window.parent = frame === "page" ? window : frame === "deep" ? middle : top;
  if (note) window.__player128 = note;
  vm.createContext(window);
  vm.runInContext(SOURCE, window);
  // window внутри и снаружи это разные объекты, а плеер сравнивает окна по ссылке
  const inside = vm.runInContext("window", window);
  const say = (source, data) => listeners.forEach((act) => act({ source, data }));
  return { window, inside, top, middle, opened, local, say, listeners };
}

//  сообщения рождаются в чужом мире vm, и deepEqual ругается на их прототипы
const plain = (value) => JSON.parse(JSON.stringify(value));

test("a frame says it is awake, to the page and to the frame above", () => {
  assert.deepEqual(run().top.heard, ["ym-player-ready"]);
  const deep = run({ frame: "deep" });
  assert.deepEqual(deep.top.heard, ["ym-player-ready"]);
  assert.deepEqual(deep.middle.heard, ["ym-player-ready"]);
});

test("commands are taken from above only", () => {
  const { say, top } = run();
  const stranger = pane("stranger");
  say(stranger, "ym-player-ping");
  assert.deepEqual(stranger.heard, []);
  say(top, "ym-player-ping");
  assert.deepEqual(top.heard, ["ym-player-ready", "ym-player-pong"]);
});

test("a late child gets everything that was said before it was born", () => {
  const { say, top, inside } = run({ href: "https://site.example/cvh.html?anime_id=5&episode=2" });
  say(top, "ym-player-ping");
  say(top, "ym-open-player");
  const child = pane("child", { parent: inside, closed: false });
  say(child, "ym-player-ready");
  assert.deepEqual(plain(child.heard), [
    "ym-player-ping",
    { type: "ym-player-config", place: "/cvh.html?anime_id=5&episode=2" },
    "ym-open-player",
  ]);
  say(top, "ym-close-player");
  assert.equal(child.heard.at(-1), "ym-close-player");
});

test("a window that is not our child gets nothing", () => {
  const { say, top } = run();
  say(top, "ym-player-ping");
  const stranger = pane("stranger", { parent: {}, closed: false });
  say(stranger, "ym-player-ready");
  assert.deepEqual(stranger.heard, []);
});

test("requests to ad networks lead nowhere, the rest is untouched", () => {
  const { window, opened } = run();
  const ask = (address) => {
    opened.length = 0;
    new window.XMLHttpRequest().open("GET", address);
    window.fetch(address);
    new window.HTMLScriptElement().src = address;
    new window.HTMLIFrameElement().src = address;
    return [...opened];
  };
  for (const ad of [
    "https://yandex.ru/ads/adfox/1/getCode",
    "https://ya.ru/ads/adfox/1/getCode",
    "https://exchange.buzzoola.com/ad/1",
    "//imasdk.googleapis.com/js/sdkloader/ima3.js",
  ]) {
    assert.deepEqual(ask(ad), Array(4).fill("blob:null/ym-ad"), ad);
  }
  for (const needed of [
    "https://yandex.ru/search?text=ads",
    "https://notsnsv.ru/x",
    "https://rooster.sky.solodcdn.com/x.ts",
    "/local.js",
  ]) {
    assert.deepEqual(ask(needed), Array(4).fill(needed), needed);
  }
});

test("the ad filter stays off when it was switched off or the host does the job", () => {
  const ad = "https://a.mts.ru/x";
  const off = run({ storage: { "ymp-adblock": "0" } });
  new off.window.XMLHttpRequest().open("GET", ad);
  assert.deepEqual(off.opened, [ad]);

  const told = run();
  told.say(told.top, { type: "ym-player-config", adblock: "host" });
  new told.window.XMLHttpRequest().open("GET", ad);
  assert.deepEqual(told.opened, [ad]);
  // выключателя владельца чужое «режу сам» не трогает
  assert.equal(told.local.getItem("ymp-adblock"), null);

  // на самой странице чужие запросы вообще не наши
  const page = run({ frame: "page" });
  new page.window.XMLHttpRequest().open("GET", ad);
  assert.deepEqual(page.opened, [ad]);
});

test("old positions are thrown away by age, not by minute", () => {
  const storage = {};
  for (let i = 0; i < 101; i++) storage[`ymp-time:/fresh/${i}`] = `10|${1_000 + i}`;
  storage["ymp-time:/ancient"] = "5000";
  const left = run({ storage }).local.all();
  assert.equal(Object.keys(left).length, 50);
  assert.equal(left["ymp-time:/ancient"], undefined);
  assert.equal(left["ymp-time:/fresh/100"], "10|1100");
});

test("as a library it only hands out mount and keeps its hands off the page", () => {
  const note = { library: true };
  const { window, listeners, top, opened } = run({ note });
  assert.equal(typeof note.mount, "function");
  assert.deepEqual(top.heard, []);
  assert.equal(listeners.length, 0);
  new window.XMLHttpRequest().open("GET", "https://a.mts.ru/x");
  assert.deepEqual(opened, ["https://a.mts.ru/x"]);
});

test("browser rules come from the very same list and only watch the players", () => {
  const hosts = parseAdHosts(SOURCE);
  assert.ok(hosts.length > 30);
  assert.deepEqual(hosts, [...new Set(hosts)].sort());
  const rules = buildAdRules(["xcec.ru", "yandex.ru/ads/"], ["kodikplayer.com"]);
  assert.deepEqual(
    rules.map((r) => [r.id, r.condition.urlFilter]),
    [
      [1, "||xcec.ru^"],
      [2, "||yandex.ru/ads/"],
    ],
  );
  assert.deepEqual(rules[0].condition.initiatorDomains, ["kodikplayer.com"]);
  assert.throws(() => parseAdHosts("var x = 1;"), /AdHosts/);
});

test("the ruleset lands in the manifest only when the package asks for it", () => {
  const meta = parseUserscriptMeta(SOURCE);
  const base = { name: "T", description: "d", __build: { adblock: { initiators: ["a.b"] } } };
  const asked = buildManifest(meta, base, "chrome");
  assert.deepEqual(asked.permissions, ["declarativeNetRequest"]);
  assert.equal(asked.declarative_net_request.rule_resources[0].path, "rules/ads.json");
  const bare = buildManifest(meta, { ...base, __build: {} }, "chrome");
  assert.equal(bare.declarative_net_request, undefined);
  assert.equal(bare.permissions, undefined);
});
