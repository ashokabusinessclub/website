import path from "node:path";
import { APIError, type CollectionBeforeOperationHook } from "payload";

export const SAFE_UPLOAD_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "application/pdf"] as const;
export const SAFE_UPLOAD_EXTENSIONS = ["jpg", "jpeg", "jfif", "png", "webp", "gif", "avif", "pdf"] as const;

/** The uploader chooses the extension, so only known-safe ones may reach the disk. */
export const enforceSafeUploadName: CollectionBeforeOperationHook = ({ args, req }) => {
  if (!req.file) return args;
  const dot = req.file.name.lastIndexOf(".");
  const extension = req.file.name.slice(dot + 1).toLowerCase();
  if (dot < 0 || !(SAFE_UPLOAD_EXTENSIONS as readonly string[]).includes(extension)) {
    throw new APIError(`File name must end in one of: ${SAFE_UPLOAD_EXTENSIONS.map((ext) => `.${ext}`).join(", ")}`, 400);
  }
  // Names written entirely in non-Latin characters are empty once made safe.
  req.file.name = `${req.file.name.slice(0, dot) || "upload"}.${extension}`;
  return args;
};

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
