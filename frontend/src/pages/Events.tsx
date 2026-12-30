import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  isValid,
  max,
  min,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { EventShots } from "@/components/EventShots";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { Rows } from "@/components/Rows";
import { useCmsContent } from "@/lib/cms";
import { formatDate, gcalUrl, type ContentEntry, type EventItem } from "@/lib/content";
import { isPast } from "@/lib/dates";
import { eventPhoto } from "@/lib/photos";
import "./Events.css";

const CALENDAR_URL = "https://calendar.google.com/calendar/u/0/r?cid=abc-events@ashoka.edu.in";
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEK = { weekStartsOn: 1 } as const;

function Calendar({ events }: { events: ContentEntry<EventItem>[] }) {
  const dated = useMemo(
    () => events.map((event) => ({ event, date: parseISO(event.data.date) })).filter(({ date }) => isValid(date)),
    [events],
  );

  const { first, last, opening } = useMemo(() => {
    const dates = dated.map(({ date }) => date);
    if (dates.length === 0) {
      const now = startOfMonth(new Date());
      return { first: subMonths(now, 6), last: addMonths(now, 6), opening: now };
    }
    const upcoming = dated.filter(({ event }) => !isPast(event.data.date)).map(({ date }) => date);
    return {
      first: subMonths(startOfMonth(min(dates)), 1),
      last: addMonths(startOfMonth(max(dates)), 1),
      // Open on the next event, or on the latest one if none are announced.
      opening: startOfMonth(upcoming.length > 0 ? min(upcoming) : max(dates)),
    };
  }, [dated]);

  const [chosen, setChosen] = useState<Date | null>(null);
  const [moved, setMoved] = useState<"earlier" | "later">();
  const month = chosen ?? opening;
  const move = (direction: "earlier" | "later") => {
    setMoved(direction);
    setChosen(direction === "earlier" ? subMonths(month, 1) : addMonths(month, 1));
  };
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), WEEK),
    end: endOfWeek(endOfMonth(month), WEEK),
  });
  const thisMonth = dated
    .filter(({ date }) => isSameMonth(date, month))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="calendar">
      <div>
        <div className="calendar-bar">
          <h3 aria-live="polite">{format(month, "MMMM yyyy")}</h3>
          <div className="actions">
            <button type="button" onClick={() => move("earlier")} disabled={month <= first}>
              Earlier
            </button>
            <button type="button" onClick={() => move("later")} disabled={month >= last}>
              Later
            </button>
          </div>
        </div>
        <div key={format(month, "yyyy-MM")} className="month" data-moved={moved}>
          {WEEKDAYS.map((day) => (
            <span key={day} className="weekday">
              {day}
            </span>
          ))}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const today = dated.filter(({ date }) => format(date, "yyyy-MM-dd") === key);
            return (
              <div key={key} className="day" data-outside={!isSameMonth(day, month) || undefined}>
                <span className={isToday(day) ? "today" : undefined}>{format(day, "d")}</span>
                {today.map(({ event }) => (
                  <Link key={event.slug} to={`/events/${event.slug}`} title={event.data.title}>
                    {event.data.title}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="agenda">
        <h3>In {format(month, "MMMM")}</h3>
        {thisMonth.length === 0 ? (
          <p>Nothing on the calendar this month. Try an earlier or later one.</p>
        ) : (
          thisMonth.map(({ event, date }) => {
            const { title, description, location } = event.data;
            const calendarUrl = isPast(event.data.date) ? null : gcalUrl({ title, date: event.data.date, description, location });
            return (
              <div key={event.slug} className="agenda-item">
                <h4>
                  <Link to={`/events/${event.slug}`}>{title}</Link>
                </h4>
                <p>
                  {format(date, "EEEE d MMMM")}
                  {location && `, ${location}`}
                </p>
                {calendarUrl && (
                  <a className="more" href={calendarUrl} target="_blank" rel="noreferrer noopener">
                    Add to Google Calendar
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function Events() {
  const { events } = useCmsContent();
  const hasUpcoming = events.some((event) => !isPast(event.data.date));
  const photographed = events.filter(eventPhoto);

  return (
    <>
      <PageHead title={hasUpcoming ? "Flagships, sessions and late-night builds" : "An archive of flagships, sessions and late-night builds"}>
        <p>
          {hasUpcoming
            ? "The club's year on one calendar, with past events and announced dates."
            : "All published dates have passed. New events appear here as they are announced."}
        </p>
        <div className="actions">
          <a className="btn light" href={CALENDAR_URL} target="_blank" rel="noreferrer noopener">
            Sync to Google Calendar
          </a>
        </div>
      </PageHead>

      {photographed.length > 0 && (
        <section className="events-photos" aria-labelledby="event-photos">
          <h2 id="event-photos" className="sr-only">
            Event photos
          </h2>
          <EventShots events={photographed.slice(0, 1)} />
          <EventShots events={photographed.slice(1, 5)} />
        </section>
      )}

      <Paper id="calendar" title="Calendar">
        <Calendar events={events} />
      </Paper>

      <Paper title="Every event">
        <Rows
          items={events.map(({ slug, data }) => ({
            to: `/events/${slug}`,
            label: formatDate(data.date),
            title: data.title,
            text: data.description,
            note: data.category,
          }))}
        />
      </Paper>
    </>
  );
}
