import { Link } from "react-router-dom";
import type { AbrItem, ContentEntry } from "@/lib/content";
import { headline, leadParagraphs } from "@/lib/text";
import "./FrontPage.css";

interface FrontPageProps {
  articles: ContentEntry<AbrItem>[];
  heading: "h2" | "h3";
}

/** The newest full piece as the lead story, with the next ones beside it. */
export function FrontPage({ articles, heading: Heading }: FrontPageProps) {
  const lead = articles.find((item) => item.data.type !== "Monocle") ?? articles[0];
  if (!lead) return <p>The first articles are on their way.</p>;
  const others = articles.filter((item) => item !== lead).slice(0, 3);
  const opening = leadParagraphs(lead.body, 2);

  return (
    <div className="front">
      <article className="lead">
        <Link to={`/abr/${lead.slug}`}>
          <Heading className="lead-title">{headline(lead.data.title)}</Heading>
        </Link>
        {lead.data.excerpt && <p className="standfirst">{lead.data.excerpt}</p>}
        {opening.length > 0 && (
          <div className="lead-text">
            {opening.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}
        <Link className="more" to={`/abr/${lead.slug}`} aria-label={`Keep reading ${headline(lead.data.title)}`}>
          Keep reading
        </Link>
      </article>
      {others.length > 0 && (
        <div className="rail">
          {others.map((item) => (
            <Link key={item.slug} to={`/abr/${item.slug}`}>
              <Heading className="rail-title">{headline(item.data.title)}</Heading>
              {item.data.excerpt && <p>{item.data.excerpt}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
