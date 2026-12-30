import type { AbrItem, ContentEntry, Department, EventItem } from "./content";

export interface PageMetadata {
  title: string;
  description: string;
}

interface Content {
  events: ContentEntry<EventItem>[];
  abrItems: ContentEntry<AbrItem>[];
  departments: ContentEntry<Department>[];
}

export const SITE_NAME = "Ashoka Business Club";
export const SITE_ORIGIN = "https://ashokabusinessclub.com";
const DEFAULT_DESCRIPTION =
  "A student-run community at Ashoka University building business fluency through research, dialogue and flagship events.";

export const pages: Record<string, PageMetadata> = {
  "/": { title: SITE_NAME, description: DEFAULT_DESCRIPTION },
  "/team": { title: `Team | ${SITE_NAME}`, description: "The students running Ashoka Business Club in 2026–27." },
  "/nibbl": { title: `nibbl. | ${SITE_NAME}`, description: "ABC's student-run dessert business at Ashoka University: the menu, the team and how to join." },
  "/abr": { title: `Ashoka Business Review | ${SITE_NAME}`, description: "Read research and commentary from the Ashoka Business Review." },
  "/events": { title: `Events archive | ${SITE_NAME}`, description: "Browse past and announced Ashoka Business Club events." },
  "/sponsors": { title: `Partners | ${SITE_NAME}`, description: "Organisations that have partnered with Ashoka Business Club." },
  "/what-awaits-you": { title: `Join us | ${SITE_NAME}`, description: "Learn about ABC departments and the student recruitment process." },
  "/privacy": { title: `Privacy policy | ${SITE_NAME}`, description: "What the Ashoka Business Club website stores, which services it uses, and how to have your information deleted." },
  "/terms": { title: `Terms and conditions | ${SITE_NAME}`, description: "The terms for using the Ashoka Business Club website and its articles, events and photos." },
  "/contact": { title: `Contact | ${SITE_NAME}`, description: "Contact Ashoka Business Club at Ashoka University." },
};

export const NOT_FOUND: PageMetadata = { title: `Page not found | ${SITE_NAME}`, description: DEFAULT_DESCRIPTION };

/** Every page's title and description by address. Used in the browser and, at build time, by scripts/static-pages.ts. */
export function describePages({ events, abrItems, departments }: Content): Record<string, PageMetadata> {
  const entry = (path: string, name: string, description?: string) =>
    [path, { title: `${name} | ${SITE_NAME}`, description: description || DEFAULT_DESCRIPTION }] as const;
  return {
    ...pages,
    ...Object.fromEntries([
      ...events.map(({ slug, data }) => entry(`/events/${slug}`, data.title, data.description)),
      ...abrItems.map(({ slug, data }) => entry(`/abr/${slug}`, data.title, data.excerpt)),
      ...departments.map(({ slug, data }) => entry(`/departments/${slug}`, data.name, data.description)),
    ]),
  };
}
