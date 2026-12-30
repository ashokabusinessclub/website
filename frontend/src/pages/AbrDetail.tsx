import { Link, useParams } from "react-router-dom";
import { Markdown } from "@/components/Markdown";
import { Paper } from "@/components/Paper";
import { Rows } from "@/components/Rows";
import { useCmsContent } from "@/lib/cms";
import { formatDate, safeMediaUrl } from "@/lib/content";
import { headline } from "@/lib/text";
import NotFound from "./NotFound";
import "./AbrDetail.css";

export default function AbrDetail() {
  const { abrItems, loading } = useCmsContent();
  const { slug } = useParams();
  const item = abrItems.find((entry) => entry.slug === slug);

  if (!item) return loading ? <div className="page-wait" /> : <NotFound />;

  const { title, excerpt, author, date, type, tags } = item.data;
  const cover = safeMediaUrl(item.data.cover);
  const images = (item.data.images ?? []).flatMap((image) => {
    const url = safeMediaUrl(image.url);
    return url ? [{ ...image, url }] : [];
  });
  const others = abrItems.filter((entry) => entry !== item).slice(0, 3);

  return (
    <>
      <article>
        <Paper>
          <h1 className="article-title">{headline(title)}</h1>
          {cover && <img className="article-cover" src={cover} alt="" />}
          <div className="story facts-last">
            <div>
              {excerpt && <p className="standfirst">{excerpt}</p>}
              <Markdown opening>{item.body}</Markdown>
              {images.length > 0 && (
                <div className="article-images">
                  {images.map((image) => (
                    <figure key={image.url}>
                      <img src={image.url} alt={image.alt || image.caption || title} loading="lazy" />
                      {image.caption && <figcaption>{image.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              )}
            </div>
            <aside className="facts">
              <dl>
                {author && (
                  <div>
                    <dt>By</dt>
                    <dd>{author}</dd>
                  </div>
                )}
                <div>
                  <dt>Published</dt>
                  <dd>
                    <time dateTime={date}>{formatDate(date)}</time>
                  </dd>
                </div>
                {type && (
                  <div>
                    <dt>In</dt>
                    <dd>{type === "Monocle" ? "The Monocle" : "The Ashoka Business Review"}</dd>
                  </div>
                )}
                {tags && tags.length > 0 && (
                  <div>
                    <dt>About</dt>
                    <dd>{tags.join(", ")}</dd>
                  </div>
                )}
              </dl>
              <div className="actions">
                <Link className="more" to="/abr">
                  Back to the Review
                </Link>
              </div>
            </aside>
          </div>
        </Paper>
      </article>

      {others.length > 0 && (
        <Paper title="More from the Review">
          <Rows
            items={others.map(({ slug: to, data }) => ({
              to: `/abr/${to}`,
              label: formatDate(data.date),
              title: headline(data.title),
              text: data.excerpt,
            }))}
          />
        </Paper>
      )}
    </>
  );
}
