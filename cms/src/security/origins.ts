export function cmsOrigin(value = process.env.CMS_SERVER_URL, production = process.env.NODE_ENV === "production"): string {
  const origin = value || (production ? "https://cms.ashokabusinessclub.com" : "http://localhost:3000");
  const parsed = new URL(origin);
  if (parsed.hostname.includes("*") || parsed.origin !== origin || parsed.username || parsed.password ||
      (production ? parsed.protocol !== "https:" : !["http:", "https:"].includes(parsed.protocol))) {
    throw new Error("CMS_SERVER_URL must be an origin (HTTPS in production), without a path or credentials");
  }
  return origin;
}

export function csrfOrigins(value = process.env.CSRF_ORIGINS, production = process.env.NODE_ENV === "production", serverOrigin = cmsOrigin(undefined, production)): string[] {
  const configured = value?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? [];
  // Never pass an empty array: Payload treats it as disabled Origin validation.
  return [...new Set([serverOrigin, ...configured.map((origin) => cmsOrigin(origin, production))])];
}

const websiteOrigins = ["https://ashokabusinessclub.com", "https://www.ashokabusinessclub.com"];

export function corsOrigins(value = process.env.CORS_ORIGINS): string[] {
  const configured = value?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? [];
  // Configuration adds origins; it can never lock the live website out of its own content.
  return [...new Set([...websiteOrigins, ...(configured.length ? configured : ["http://localhost:8080"])])];
}
