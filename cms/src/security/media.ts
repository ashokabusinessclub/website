import path from "node:path";

export const SAFE_UPLOAD_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "application/pdf"] as const;

export function mediaDirectory(configured = process.env.CMS_MEDIA_DIR, production = process.env.NODE_ENV === "production", cwd = process.cwd()): string {
  if (configured) {
    if (!path.isAbsolute(configured)) throw new Error("CMS_MEDIA_DIR must be an absolute path outside public");
    if (configured.split(path.sep).includes("public")) throw new Error("CMS_MEDIA_DIR must be outside public");
    return configured;
  }
  if (production) return "/opt/abc/cms/shared/media";
  // npm runs CMS scripts with cms/ as cwd; also support repository-root tooling.
  return path.resolve(cwd, path.basename(cwd) === "cms" ? "media" : "cms/media");
}
