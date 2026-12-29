import { Link } from "react-router-dom";
import type { ContentEntry, EventItem } from "@/lib/content";
import { eventPhoto } from "@/lib/photos";
import { Photo } from "./Photo";

/** Events as photos laid edge to edge on the table. Events without a photo are left out. */
export function EventShots({ events }: { events: ContentEntry<EventItem>[] }) {
  return (
    <div className="shots">
      {events.map((event) => {
        const photo = eventPhoto(event);
        return photo ? (
          <Link key={event.slug} to={`/events/${event.slug}`} className="shot">
            <div className="shot-photo">
              <Photo src={photo} alt="" sizes={events.length === 1 ? "100vw" : "(max-width: 760px) 100vw, 60vw"} />
            </div>
            <div className="shot-text">
              <h3>{event.data.title}</h3>
              {event.data.description && <p>{event.data.description}</p>}
            </div>
          </Link>
        ) : null;
      })}
    </div>
  );
}
