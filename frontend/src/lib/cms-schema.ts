import { z } from "zod";

// Zod compiles validators with `new Function` by default, which our CSP forbids.
z.config({ jitless: true });

// Validate at the network boundary, before a snapshot can replace bundled content.
// Payload returns null for optional fields; normalize those to absent values.
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => value === null ? undefined : value, schema.optional());
const text = optional(z.string());
const order = optional(z.number().finite());
const stringList = optional(z.array(z.string().max(1000)).max(100));
const media = optional(z.union([
  z.string(),
  z.number().finite(), // An unpopulated relationship is harmless and is ignored.
  z.object({ url: text }),
]));
const base = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  content: text,
});
const dated = base.extend({ title: z.string().min(1), date: z.string().min(1) });
const schemas = {
  departments: base.extend({
    name: z.string().min(1), description: z.string(), responsibilities: stringList,
    order, icon: text,
  }),
  events: dated.extend({
    category: text, cover: text, coverImage: media, location: text,
    description: text, featured: optional(z.boolean()), applyUrl: text,
  }),
  "abr-items": dated.extend({
    author: text, type: text, cover: text, coverImage: media, tags: stringList,
    excerpt: text,
    images: optional(z.array(z.object({ image: media, url: text, caption: text, alt: text }))),
  }),
  sponsors: base.extend({
    name: z.string().min(1), logo: text, logoDark: text, logoImage: media,
    logoDarkImage: media, description: text, website: text, year: text, order,
  }),
  "nibbl-menu": base.extend({
    name: z.string().min(1), category: z.string().min(1), note: text, price: text,
    tag: text, available: optional(z.boolean()), order,
  }),
};

export type CmsCollectionName = keyof typeof schemas;
export interface CmsDoc {
  slug: string;
  content?: string;
  [key: string]: unknown;
}

export function parseCmsCollection(name: CmsCollectionName, response: unknown): CmsDoc[] {
  const result = z.object({ docs: z.array(schemas[name]).min(1).max(100) }).safeParse(response);
  if (!result.success) {
    // Never include API content or validation values in logs/error messages.
    throw new Error(`CMS ${name}: invalid snapshot; retaining bundled content`);
  }
  return result.data.docs as CmsDoc[];
}
