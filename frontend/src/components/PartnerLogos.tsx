import { useState } from "react";
import { Link } from "react-router-dom";
import { useCmsContent } from "@/lib/cms";
import { safeExternalUrl, safeMediaUrl } from "@/lib/content";

/**
 * `compact` shows only partners with a logo; the full list ends with an open space.
 * A logo that fails to load is replaced by the partner's name.
 */
export function PartnerLogos({ compact = false }: { compact?: boolean }) {
  const { sponsors } = useCmsContent();
  const [failed, setFailed] = useState<string[]>([]);
  const partners = sponsors.map(({ slug, data }) => ({
    slug,
    name: data.name,
    logo: failed.includes(slug) ? undefined : safeMediaUrl(data.logo),
    website: safeExternalUrl(data.website),
  }));

  return (
    <ul className="logos">
      {partners
        .filter((partner) => !compact || partner.logo)
        .map(({ slug, name, logo, website }) => {
          const mark = logo ? (
            <img src={logo} alt={name} loading="lazy" onError={() => setFailed((slugs) => [...slugs, slug])} />
          ) : (
            name
          );
          return (
            <li key={slug} className="logo">
              {website ? (
                <a href={website} target="_blank" rel="noreferrer noopener">
                  {mark}
                </a>
              ) : (
                mark
              )}
            </li>
          );
        })}
      {!compact && (
        <li className="logo open">
          <Link to="/contact">Your logo</Link>
        </li>
      )}
    </ul>
  );
}
