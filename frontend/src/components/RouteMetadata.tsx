import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCmsContent } from "@/lib/cms";
import { describePages, NOT_FOUND, SITE_ORIGIN } from "@/lib/page-metadata";

function setMeta(selector: string, attribute: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    const [key, rawName] = selector.slice(5, -2).split('="');
    element.setAttribute(key, rawName);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

export function RouteMetadata(): null {
  const pathname = useLocation().pathname.replace(/(.)\/$/, "$1");
  const { events, abrItems, departments, loading } = useCmsContent();

  useEffect(() => {
    const found = describePages({ events, abrItems, departments })[pathname];
    // It may be new in the CMS: say nothing until that has answered.
    if (!found && loading) return;
    const { title, description } = found ?? NOT_FOUND;

    document.title = title;
    setMeta('meta[name="robots"]', "content", found ? "index, follow" : "noindex");
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", `${SITE_ORIGIN}${pathname}`);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    canonical?.setAttribute("href", `${SITE_ORIGIN}${pathname}`);
  }, [abrItems, departments, events, loading, pathname]);

  return null;
}
