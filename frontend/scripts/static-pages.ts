import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { createServer, type Plugin, type ResolvedConfig } from "vite";
import type * as Content from "../src/lib/content";
import { describePages, NOT_FOUND, SITE_ORIGIN, type PageMetadata } from "../src/lib/page-metadata";

const PHOTOS = "/uploads/abc-images/";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function replace(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has nothing matching ${pattern}`);
  return html.replace(pattern, (_, before: string, after: string) => before + escape(value) + after);
}

/** index.html with one page's own title, description, address and picture. */
export function pageHtml(html: string, path: string | null, { title, description }: PageMetadata, photo?: string): string {
  let page = replace(html, /(<title>)[^<]*(<\/title>)/, title);
  for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    page = replace(page, new RegExp(`(<meta ${name} content=")[^"]*(")`), description);
  }
  for (const name of ['property="og:title"', 'name="twitter:title"']) {
    page = replace(page, new RegExp(`(<meta ${name} content=")[^"]*(")`), title);
  }
  if (path === null) {
    return page.replace(/ *<link rel="canonical"[^>]*>/, '    <meta name="robots" content="noindex" />');
  }
  page = replace(page, /(<link rel="canonical" href=")[^"]*(")/, SITE_ORIGIN + path);
  page = replace(page, /(<meta property="og:url" content=")[^"]*(")/, SITE_ORIGIN + path);
  if (photo) {
    page = replace(page, /(<meta property="og:image" content=")[^"]*(")/, SITE_ORIGIN + photo);
    page = page.replace(/ *<meta property="og:image:(width|height|alt)"[^>]*>\n/g, "");
  }
  return page;
}

/**
 * Link previews and search engines read a page before its scripts run, so each page gets its
 * own copy of index.html, plus 404.html for unknown addresses and a sitemap. Items that exist
 * only in the CMS are not known here; vercel.json sends those to index.html.
 */
export function staticPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "static-pages",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const server = await createServer({
        configFile: false,
        root: config.root,
        logLevel: "error",
        appType: "custom",
        optimizeDeps: { noDiscovery: true },
        server: { middlewareMode: true, ws: false, watch: null },
      });
      try {
        const content = (await server.ssrLoadModule("/src/lib/content.ts")) as typeof Content;
        const out = resolve(config.root, config.build.outDir);
        const html = await readFile(join(out, "index.html"), "utf8");
        const pages = describePages(content);
        const photos = Object.fromEntries(
          content.events.flatMap(({ slug, data }) =>
            data.cover?.startsWith(PHOTOS) ? [[`/events/${slug}`, data.cover.replace(PHOTOS, `${PHOTOS}900/`)]] : [],
          ),
        );
        for (const [path, metadata] of Object.entries(pages)) {
          if (path === "/") continue;
          const file = join(out, path, "index.html");
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, pageHtml(html, path, metadata, photos[path]));
        }
        await writeFile(join(out, "404.html"), pageHtml(html, null, NOT_FOUND));
        const urls = Object.keys(pages).map((path) => `  <url><loc>${escape(SITE_ORIGIN + path)}</loc></url>\n`);
        await writeFile(
          join(out, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`,
        );
      } finally {
        await server.close();
      }
    },
  };
}
