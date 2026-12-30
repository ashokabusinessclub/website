import { useParams, Link } from "react-router-dom";
import { EventShots } from "@/components/EventShots";
import { Markdown } from "@/components/Markdown";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { useCmsContent } from "@/lib/cms";
import { formatDate, gcalUrl, safeExternalUrl } from "@/lib/content";
import { isPast } from "@/lib/dates";
import { eventPhoto } from "@/lib/photos";
import NotFound from "./NotFound";

export default function EventDetail() {
  const { events, loading } = useCmsContent();
  const { slug } = useParams();
  const event = events.find((entry) => entry.slug === slug);

  if (!event) return loading ? <div className="page-wait" /> : <NotFound />;

  const { title, date, category, location, description } = event.data;
  const photo = eventPhoto(event);
  const past = isPast(date);
  // nibbl. keeps recruiting after its event date.
  const applyUrl = past && slug !== "nibbl" ? undefined : safeExternalUrl(event.data.applyUrl);
  const calendarUrl = past ? null : gcalUrl({ title, date, description, location });
  const others = events.filter((entry) => entry !== event && eventPhoto(entry)).slice(0, 2);

  return (
    <>
      <PageHead title={title} photo={photo && { src: photo, alt: `Photo from ${title}`, position: "50% 76%" }}>
        <p>{description}</p>
      </PageHead>

      <Paper>
        <div className="story">
          <Markdown opening>{event.body}</Markdown>
          <aside className="facts">
            <dl>
              <div>
                <dt>Date</dt>
                <dd>
                  <time dateTime={date}>{formatDate(date)}</time>
                </dd>
              </div>
              {location && (
                <div>
                  <dt>Place</dt>
                  <dd>{location}</dd>
                </div>
              )}
              {category && (
                <div>
                  <dt>Kind</dt>
                  <dd>{category}</dd>
                </div>
              )}
            </dl>
            <div className="actions">
              {applyUrl && (
                <a className="btn" href={applyUrl} target="_blank" rel="noreferrer noopener">
                  Apply
                </a>
              )}
              {calendarUrl && (
                <a className="more" href={calendarUrl} target="_blank" rel="noreferrer noopener">
                  Add to Google Calendar
                </a>
              )}
              <Link className="more" to="/events">
                All events
              </Link>
            </div>
          </aside>
        </div>
      </Paper>

      {others.length > 0 && (
        <section className="on-table">
          <h2 className="table-title">More events</h2>
          <EventShots events={others} />
        </section>
      )}
    </>
  );
}
