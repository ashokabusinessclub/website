import assert from "node:assert/strict";
import test from "node:test";
import type { PayloadRequest } from "payload";
import { Users } from "../collections/Users";
import { Media } from "../collections/Media";
import { validateStringArray } from "../fields/validation";
import { cmsOrigin, corsOrigins, csrfOrigins } from "./origins";
import { mediaDirectory } from "./media";
import { limitPublicRead } from "./queries";

test("only administrators can unlock another account", async () => {
  for (const [user, expected] of [[null, false], [{ collection: "users", id: 2, role: "editor" }, false], [{ collection: "users", id: 1, role: "admin" }, true]] as const) {
    assert.equal(await Users.access!.unlock!({ req: { user } as PayloadRequest }), expected);
  }
});

test("public REST reads cannot request unlimited results or excessive relationship depth", async () => {
  for (const limit of [0, -1, Infinity, 100000, undefined, 2]) {
    const req = { user: null, payloadAPI: "REST" } as PayloadRequest;
    const args = { req, limit, pagination: false, depth: 100 };
    await limitPublicRead({ args, req, operation: "read" } as Parameters<typeof limitPublicRead>[0]);
    assert.equal(args.pagination, true);
    assert.equal(args.depth, 2);
    assert.equal(args.limit, limit === 2 ? 2 : 100);
  }
});

test("trusted local export pagination is preserved", async () => {
  const req = { user: null, payloadAPI: "local" } as PayloadRequest;
  const args = { req, limit: 250, pagination: false, depth: 0 };
  await limitPublicRead({ args, req, operation: "read" } as Parameters<typeof limitPublicRead>[0]);
  assert.equal(args.limit, 250);
  assert.equal(args.pagination, false);
});

test("auth origins reject malformed configuration and empty CSRF retains CMS trust", () => {
  assert.equal(cmsOrigin(undefined, true), "https://cms.ashokabusinessclub.com");
  assert.deepEqual(csrfOrigins(" , ", true), ["https://cms.ashokabusinessclub.com"]);
  for (const origin of ["*", "https://*.example.com", "https://example.com/path", "http://example.com", "https://user:pass@example.com"]) assert.throws(() => csrfOrigins(origin, true));
});

test("CORS configuration adds origins without removing the website", () => {
  const website = ["https://ashokabusinessclub.com", "https://www.ashokabusinessclub.com"];
  assert.deepEqual(corsOrigins(" , "), [...website, "http://localhost:8080"]);
  assert.deepEqual(corsOrigins("https://cms.ashokabusinessclub.com"), [...website, "https://cms.ashokabusinessclub.com"]);
  assert.deepEqual(corsOrigins(website.join(", ")), website);
});

test("uploads exclude active image types and are stored outside public", () => {
  assert.ok(Media.upload && typeof Media.upload !== "boolean");
  assert.ok(!Media.upload.mimeTypes?.includes("image/svg+xml"));
  assert.ok(!Media.upload.mimeTypes?.includes("image/*"));
  assert.equal(mediaDirectory(undefined, true), "/opt/abc/cms/shared/media");
  assert.equal(mediaDirectory(undefined, false, "/repo/cms"), "/repo/cms/media");
  assert.equal(mediaDirectory(undefined, false, "/repo"), "/repo/cms/media");
  assert.throws(() => mediaDirectory("/repo/public/media", true));
  assert.throws(() => mediaDirectory("relative/path", true));
});

test("editorial JSON permits only bounded nullable string lists", () => {
  for (const value of [null, undefined, [], ["Finance", "Research"]]) assert.equal(validateStringArray(value), true);
  for (const value of [{}, "Finance", [null], [7], [["nested"]], Array(101).fill("a"), ["x".repeat(1001)]]) assert.equal(typeof validateStringArray(value), "string");
});

test("Payload rejects scripted SVG even when its filename and declared MIME impersonate PNG", async () => {
  const { checkFileRestrictions } = await import(new URL("./uploads/checkFileRestrictions.js", import.meta.resolve("payload")).href);
  const data = Buffer.from('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  for (const name of ["payload.svg", "payload.png"]) {
    await assert.rejects(checkFileRestrictions({
      collection: Media,
      req: { payload: { logger: { warn() {}, error() {} } } },
      file: { name, data, size: data.length, mimetype: name.endsWith(".png") ? "image/png" : "image/svg+xml" },
    }));
  }
});
