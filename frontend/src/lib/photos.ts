import { events as bundledEvents, type ContentEntry, type EventItem } from "./content";
import { safeMediaUrl } from "./urls";

const PHOTOS = "/uploads/abc-images/";

const DEPARTMENT_PHOTOS: Record<string, string> = {
  finance: `${PHOTOS}department-finance.jpg`,
  "externals-collaborations": `${PHOTOS}department-externals.jpg`,
  "industry-collaborations": `${PHOTOS}department-industry.jpg`,
  "learning-development": `${PHOTOS}department-learning.jpg`,
  marketing: `${PHOTOS}department-marketing.jpg`,
  "ashoka-business-review": `${PHOTOS}department-abr.jpg`,
};

export const departmentPhoto = (slug: string): string | undefined => DEPARTMENT_PHOTOS[slug];

/** CMS events may have no cover, so fall back to the photo bundled with the site. */
export function eventPhoto(event: ContentEntry<EventItem>): string | undefined {
  return (
    safeMediaUrl(event.data.cover) ??
    safeMediaUrl(bundledEvents.find((bundled) => bundled.slug === event.slug)?.data.cover)
  );
}

/** Every photo in /uploads/abc-images has a 900px-wide copy in its 900 folder. */
export function photoSrcSet(src: string): string | undefined {
  const name = src.startsWith(PHOTOS) ? src.slice(PHOTOS.length) : "";
  return /^[\w-]+\.jpg$/.test(name) ? `${PHOTOS}900/${name} 900w, ${src} 2000w` : undefined;
}
