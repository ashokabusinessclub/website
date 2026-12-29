import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  for (const [preference, expected] of [["light", false], ["dark", true], [null, true]]) {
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
