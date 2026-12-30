import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import type { PayloadRequest } from "payload";
import sharp from "sharp";
import payloadConfig from "./payload.config";

// Payload does not export these; run the same steps as POST /api/media, minus the database.
const internal = (file: string) => import(new URL(file, import.meta.resolve("payload")).href);
const { processMultipartFormdata } = await internal("./uploads/fetchAPI-multipart/index.js");
const { generateFileData } = await internal("./uploads/generateFileData.js");

const config = await payloadConfig;
const media = config.collections.find(({ slug }) => slug === "media")!;
const staticDir = await mkdtemp(path.join(tmpdir(), "abc-cms-media-"));
after(() => rm(staticDir, { recursive: true, force: true }));

const image = (format: "png" | "webp" | "jpeg" | "avif") =>
  sharp({ create: { width: 900, height: 900, channels: 3, background: "#336699" } }).toFormat(format).toBuffer();

async function upload(name: string, data: Buffer, type: string) {
  const body = new FormData();
  body.append("file", new Blob([new Uint8Array(data)], { type }), name);
  const { files } = await processMultipartFormdata({
    options: config.upload,
    request: new Request("http://localhost/api/media", { method: "POST", body }),
  });
  const req = {
    file: files.file,
    payloadAPI: "REST",
    query: {},
    t: (key: string) => key,
    payload: {
      config,
      db: { findOne: async () => null },
      logger: { warn() {}, error() {} },
    },
  } as unknown as PayloadRequest;
  for (const hook of media.hooks.beforeOperation ?? []) {
    await hook({ args: { req }, collection: media, context: {}, operation: "create", req } as unknown as Parameters<typeof hook>[0]);
  }
  return generateFileData({
    collection: { config: { ...media, upload: { ...media.upload, staticDir } } },
    data: {},
    operation: "create",
    req,
    throwOnMissingFile: true,
  }) as Promise<{
    data: { filename: string; sizes: Record<string, { filename: string; width: number; height: number; mimeType: string }> };
    files: { path: string; buffer: Buffer }[];
  }>;
}

test("uploaded files keep their extension and a safe name", async () => {
  const png = await image("png");
  for (const [name, data, type, expected] of [
    ["t.png", png, "image/png", "t.png"],
    ["photo.webp", await image("webp"), "image/webp", "photo.webp"],
    ["photo.jpeg", await image("jpeg"), "image/jpeg", "photo.jpeg"],
    ["photo.avif", await image("avif"), "image/avif", "photo.avif"],
    ["My Photo (1).v2.PNG", png, "image/png", "MyPhoto1v2.png"],
    ["../../evil.png", png, "image/png", "evil.png"],
    ["日本.png", png, "image/png", "upload.png"],
  ] as const) {
    assert.equal((await upload(name, data, type)).data.filename, expected);
  }
});

test("uploads cannot choose an extension outside the allowlist", async () => {
  const png = await image("png");
  for (const name of ["page.html", "page.xhtml", "logo.svg", "run.php", "t.png.js", "noextension"]) {
    await assert.rejects(upload(name, png, "image/png"), /File name must end in/, name);
  }
});

test("thumbnail and card images are generated at their configured sizes", async () => {
  const { data, files } = await upload("t.png", await image("png"), "image/png");
  for (const [size, width, height] of [["thumbnail", 300, 300], ["card", 768, 480]] as const) {
    const filename = `t-${width}x${height}.png`;
    assert.equal(data.sizes[size].filename, filename);
    assert.equal(data.sizes[size].mimeType, "image/png");
    const saved = files.find((file) => file.path === path.join(staticDir, filename));
    assert.ok(saved, `${filename} is written to the media directory`);
    const metadata = await sharp(saved.buffer).metadata();
    assert.deepEqual([metadata.width, metadata.height], [width, height]);
  }
});

test("upload size and file count limits still apply", async () => {
  await assert.rejects(upload("big.png", Buffer.alloc(10 * 1024 * 1024 + 1), "image/png"), { status: 413 });
  const body = new FormData();
  for (const name of ["a.png", "b.png"]) body.append(name, new Blob(["x"], { type: "image/png" }), name);
  await assert.rejects(processMultipartFormdata({
    options: config.upload,
    request: new Request("http://localhost/api/media", { method: "POST", body }),
  }), { status: 413 });
});
