import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
function loadSource(path, mocks = {}, globals = {}) {
  const compiled = ts.transpileModule(source(path).replaceAll("import.meta.env.VITE_CMS_URL", '"https://cms.example.com"'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const module = { exports: {} };
  runInNewContext(compiled, {
    module, exports: module.exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
    ...globals,
  });
  return module.exports;
}
const schema = loadSource("src/lib/cms-schema.ts");
const { parseCmsCollection } = schema;
const fixtures = {
  departments: { slug: "finance", name: "Finance", description: "Research", responsibilities: ["Research"] },
  events: { slug: "speaker", title: "Speaker", date: "2026-09-01T00:00:00.000Z", featured: true },
  "abr-items": { slug: "article", title: "Article", date: "2026-09-01", tags: ["Finance"], images: [{ image: { url: "/api/media/file/image.png" }, caption: null }] },
  sponsors: { slug: "partner", name: "Partner", logoImage: 1, year: "2026" },
  "nibbl-menu": { slug: "snack", name: "Snack", category: "Nostalgic Classics", price: "₹120", available: true },
};

test("all valid collection contracts accept populated media, IDs, and nullable optional fields", () => {
  for (const [name, fixture] of Object.entries(fixtures)) {
    const [doc] = parseCmsCollection(name, { docs: [{ ...fixture, content: null, unknownField: "discard" }] });
    assert.equal(doc.slug, fixture.slug);
    assert.equal(doc.content, undefined);
    assert.equal(doc.unknownField, undefined);
  }
});

test("malformed documents and responses are rejected before rendering", () => {
  for (const name of Object.keys(fixtures)) {
    for (const response of [null, [], { docs: null }, { docs: [] }, { docs: [null] }, { docs: ["text"] }, { docs: [{ ...fixtures[name], content: {} }] }]) {
      assert.throws(() => parseCmsCollection(name, response), /invalid snapshot/);
    }
  }
  for (const [name, field] of [["departments", "responsibilities"], ["abr-items", "tags"]]) {
    for (const value of ["valid JSON string", [{ text: "object" }], [null], 10, {}, Array(101).fill("tag"), ["x".repeat(1001)]]) {
      assert.throws(() => parseCmsCollection(name, { docs: [{ ...fixtures[name], [field]: value }] }), /invalid snapshot/);
    }
  }
  for (const images of [[null], [{ image: { url: {} } }], [{ caption: {} }]]) {
    assert.throws(() => parseCmsCollection("abr-items", { docs: [{ ...fixtures["abr-items"], images }] }), /invalid snapshot/);
  }
});

test("invalid CMS snapshot preserves the bundled site; valid snapshot renders live content", async () => {
  let queryOptions;
  let queryData;
  let invalid = true;
  const bundled = { departments: [], events: [], abrItems: [], sponsors: [], nibblMenuItems: [] };
  const cms = loadSource("src/lib/cms.tsx", {
    react: { ...require("react"), useMemo: (fn) => fn() },
    "@tanstack/react-query": { useQuery: (options) => { queryOptions = options; return { data: queryData, isFetching: false }; } },
    "./content": bundled,
    "./urls": { safeExternalUrl: (url) => url, safeMediaUrl: (url) => url },
    "./cms-schema": schema,
  }, {
    AbortSignal,
    fetch: async (url) => {
      const name = new URL(url).pathname.split("/").pop();
      const fixture = { ...fixtures[name] };
      if (invalid && name === "abr-items") fixture.tags = [{ text: "bad" }];
      return { ok: true, json: async () => ({ docs: [fixture] }) };
    },
  });
  assert.equal(cms.CmsProvider({ children: null }).props.value.source, "markdown");
  await assert.rejects(queryOptions.queryFn(), /invalid snapshot/);
  const fallback = cms.CmsProvider({ children: null }).props.value;
  assert.equal(fallback.source, "markdown");
  assert.equal(fallback.departments, bundled.departments);
  invalid = false;
  queryData = await queryOptions.queryFn();
  const live = cms.CmsProvider({ children: null }).props.value;
  assert.equal(live.source, "cms");
  assert.equal(live.abrItems[0].data.tags[0], "Finance");
  assert.equal(live.abrItems[0].data.images[0].url, "/api/media/file/image.png");
});

test("theme initialization works as an external script with restrictive script CSP", () => {
  const html = source("index.html");
  assert.match(html, /<script src="\/theme-init\.js"><\/script>/);
  assert.doesNotMatch(html, /<script\s*>/);
  const config = JSON.parse(source("vercel.json"));
  const csp = config.headers[0].headers.find(({ key }) => key === "Content-Security-Policy").value;
  assert.equal(csp.split(";").find((directive) => directive.trim().startsWith("script-src")).trim(), "script-src 'self'");
  for (const [preference, expected] of [["light", false], ["dark", true], [null, false]]) {
    let dark;
    const root = { classList: { toggle: (_, value) => { dark = value; } }, style: {} };
    runInNewContext(source("public/theme-init.js"), { localStorage: { getItem: () => preference }, document: { documentElement: root } });
    assert.equal(dark, expected);
    assert.equal(root.style.colorScheme, expected ? "dark" : "light");
  }
  assert.doesNotThrow(() => runInNewContext(source("public/theme-init.js"), { localStorage: { getItem: () => { throw new Error("Storage unavailable"); } } }));
});

test("fonts and embedded maps are allowed by the production CSP", () => {
  const config = JSON.parse(source("vercel.json"));
  const csp = config.headers[0].headers.find(({ key }) => key === "Content-Security-Policy").value;
  const frameSources = csp.split(";").map((part) => part.trim().split(/\s+/)).find(([name]) => name === "frame-src").slice(1);
  const embeds = [...source("src/pages/Contact.tsx").matchAll(/_EMBED_URL = `(https:\/\/[^/]+)/g)].map((match) => match[1]);
  assert.equal(embeds.length, 2);
  for (const origin of embeds) assert.ok(frameSources.includes(origin), `${origin} is missing from frame-src`);
  for (const path of ["src/index.css", "src/fonts.css"]) {
    assert.doesNotMatch(source(path), /(@import\s+|url\()(url\()?['"]?https?:/, `${path} loads a remote stylesheet or font`);
  }
});

test("the board seats every square exactly once around its edge", () => {
  const { ringCapacity, ringFor, ringSize, ringPosition } = loadSource("src/lib/board.ts");
  for (const count of [6, 8, 10, 12, 14]) {
    const [cols, rows] = ringSize(count);
    const seats = Array.from({ length: count + 4 }, (_, i) => Array.from(ringPosition(i, cols, rows)));
    assert.equal(2 * (cols + rows) - 4, count + 4);
    assert.equal(new Set(seats.map(String)).size, seats.length);
    for (const [row, col] of seats) {
      assert.ok(row >= 1 && row <= rows && col >= 1 && col <= cols);
      assert.ok(row === 1 || row === rows || col === 1 || col === cols);
    }
  }
  assert.equal(ringCapacity(13), 12);
  assert.equal(ringCapacity(40), 14);
  assert.equal(ringFor(7), 8);
});

test("lead paragraphs are plain text without headings, lists or link markup", () => {
  const { headline, leadParagraphs } = loadSource("src/lib/text.ts");
  const body = "## Title\n\nFirst **bold**\nline with [a link](https://x.test).\n\n- item\n\n![alt](/a.png)\n\nSecond.\n\nThird.";
  assert.deepEqual(Array.from(leadParagraphs(body, 2)), ["First bold line with a link.", "Second."]);
  assert.equal(headline("Monocle: Reading Rates"), "Reading Rates");
});

test("events without a CMS cover fall back to the photo bundled with the site", () => {
  const { eventPhoto, photoSrcSet } = loadSource("src/lib/photos.ts", {
    "./content": { events: [{ slug: "launch", data: { cover: "/uploads/abc-images/event-abr-launch.jpg" } }] },
    "./urls": loadSource("src/lib/urls.ts", {}, { URL }),
  });
  assert.equal(eventPhoto({ slug: "launch", data: {} }), "/uploads/abc-images/event-abr-launch.jpg");
  assert.equal(eventPhoto({ slug: "launch", data: { cover: "https://cms.example.com/new.jpg" } }), "https://cms.example.com/new.jpg");
  assert.equal(eventPhoto({ slug: "unknown", data: {} }), undefined);
  assert.equal(photoSrcSet("https://cms.example.com/new.jpg"), undefined);
});

test("every bundled photo has the smaller copy its srcset promises", () => {
  const folder = new URL("../public/uploads/abc-images/", import.meta.url);
  const photos = readdirSync(folder).filter((name) => name.endsWith(".jpg"));
  assert.ok(photos.length > 0);
  for (const name of photos) assert.ok(existsSync(new URL(`900/${name}`, folder)), `900/${name} is missing`);
});

test("the privacy policy names every site the pages embed", () => {
  const names = { "www.google.com": "Google Maps", "www.openstreetmap.org": "OpenStreetMap", "themonoclebyabr.substack.com": "Substack" };
  const config = JSON.parse(source("vercel.json"));
  const csp = config.headers[0].headers.find(({ key }) => key === "Content-Security-Policy").value;
  const frames = csp.split(";").map((part) => part.trim().split(/\s+/)).find(([name]) => name === "frame-src").slice(1);
  const policy = source("content/legal/privacy.md");
  for (const frame of frames) {
    const { host } = new URL(frame);
    assert.ok(names[host], `${host} is embedded but has no name here`);
    assert.ok(policy.includes(names[host]), `${names[host]} is missing from the privacy policy`);
  }
});

test("only pages that may be new in the CMS are answered with the homepage file", () => {
  const { rewrites, headers } = JSON.parse(source("vercel.json"));
  assert.equal(rewrites.length, 1);
  const homepage = new RegExp(`^${rewrites[0].source}$`);
  for (const path of ["/events/new-event", "/abr/new-article/", "/departments/new"]) assert.match(path, homepage);
  for (const path of ["/static/index-abc.css", "/assets/index-abc.css", "/uploads/gone.jpg", "/events/gone.jpg", "/typo", "/events/a/b"]) {
    assert.doesNotMatch(path, homepage);
  }
  assert.match(source("vite.config.ts"), /assetsDir: "static"/);
  const cache = headers.find((rule) => rule.source === "/static/(.*)").headers[0].value;
  assert.ok(Number(cache.match(/max-age=(\d+)/)[1]) <= 300);
  assert.doesNotMatch(cache, /immutable/);
});

test("an event is over only once its day has ended in India", () => {
  const { isPast } = loadSource("src/lib/dates.ts");
  for (const date of ["2026-10-18", "2026-10-18T00:00:00.000Z", "2026-10-18T06:30:00.000Z"]) {
    assert.equal(isPast(date, Date.parse("2026-10-18T09:00:00+05:30")), false);
    assert.equal(isPast(date, Date.parse("2026-10-18T23:59:00+05:30")), false);
    assert.equal(isPast(date, Date.parse("2026-10-19T00:00:00+05:30")), true);
  }
  assert.equal(isPast("not a date"), false);
});

test("a page's stylesheet never restyles a class used elsewhere", () => {
  const root = new URL("../src/", import.meta.url);
  const files = readdirSync(root, { recursive: true }).map(String);
  const read = (name) => readFileSync(new URL(name, root), "utf8");
  const components = files.filter((name) => name.endsWith(".tsx"));
  for (const sheet of files.filter((name) => /^pages\/.*\.css$/.test(name))) {
    // Every page's styles stay loaded, so a class that opens a rule must belong to that page.
    const owned = new Set([...read(sheet).matchAll(/^\s*\.([\w-]+)(?=[\s,{:[])(?!.*\S\s+\S.*\{)/gm)].map((match) => match[1]));
    for (const name of components.filter((file) => file !== sheet.replace(".css", ".tsx"))) {
      const used = [...read(name).matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)].flatMap(([, text, code]) => (text ?? code).match(/[\w-]+/g) ?? []);
      for (const className of used) assert.ok(!owned.has(className), `${sheet} styles .${className}, which ${name} also uses`);
    }
  }
});

test("each page's HTML carries its own escaped title, address and picture", () => {
  const compiled = loadSource("scripts/static-pages.ts", {
    vite: {},
    "../src/lib/page-metadata": loadSource("src/lib/page-metadata.ts"),
  });
  const metadata = { title: 'Q&A "live"', description: "<b> costs $1" };
  const page = compiled.pageHtml(source("index.html"), "/events/qa", metadata, "/uploads/abc-images/900/qa.jpg");
  assert.match(page, /<title>Q&amp;A &quot;live&quot;<\/title>/);
  assert.equal(page.match(/content="&lt;b&gt; costs \$1"/g).length, 3);
  assert.match(page, /rel="canonical" href="https:\/\/ashokabusinessclub\.com\/events\/qa"/);
  assert.match(page, /og:image" content="https:\/\/ashokabusinessclub\.com\/uploads\/abc-images\/900\/qa\.jpg"/);
  const missing = compiled.pageHtml(source("index.html"), null, metadata);
  assert.match(missing, /name="robots" content="noindex"/);
  assert.doesNotMatch(missing, /canonical/);
});
