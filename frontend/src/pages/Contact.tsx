import { useEffect, useState } from "react";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL } from "@/lib/site";
import "./Contact.css";

const ASHOKA_COORDS = {
  lat: 28.9470078,
  lon: 77.1012554,
};
const ADDRESS = [
  "Plot No. 2, Rajiv Gandhi Education City,",
  "Rai, Sonipat, Haryana 131029, India",
];

const APPLE_MAPS_URL = "https://maps.apple.com/?q=Ashoka+University+Sonipat";
const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${ASHOKA_COORDS.lat},${ASHOKA_COORDS.lon}`;
const GOOGLE_MAPS_EMBED_URL = `https://www.google.com/maps?q=${ASHOKA_COORDS.lat},${ASHOKA_COORDS.lon}&t=m&z=15&output=embed&hl=en`;
const OPENSTREETMAP_URL = `https://www.openstreetmap.org/?mlat=${ASHOKA_COORDS.lat}&mlon=${ASHOKA_COORDS.lon}#map=15/${ASHOKA_COORDS.lat}/${ASHOKA_COORDS.lon}`;
const OPENSTREETMAP_EMBED_URL = `https://www.openstreetmap.org/export/embed.html?bbox=77.0812554%2C28.9270078%2C77.1212554%2C28.9670078&layer=mapnik&marker=${ASHOKA_COORDS.lat}%2C${ASHOKA_COORDS.lon}`;

const MAP_LINKS = [
  ["Google Maps", GOOGLE_MAPS_URL],
  ["Apple Maps", APPLE_MAPS_URL],
  ["OpenStreetMap", OPENSTREETMAP_URL],
];

function CampusMap() {
  const [mapSource, setMapSource] = useState<"google" | "openstreetmap">("google");
  const [mapReady, setMapReady] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (mapSource !== "google" || mapReady) return undefined;

    const timeout = window.setTimeout(() => {
      setMapSource("openstreetmap");
      setMapReady(false);
      setShowFallback(true);
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [mapSource, mapReady]);

  const iframeSrc = mapSource === "google" ? GOOGLE_MAPS_EMBED_URL : OPENSTREETMAP_EMBED_URL;
  const providerName = mapSource === "google" ? "Google Maps" : "OpenStreetMap";

  return (
    <div className="map">
      <iframe
        key={mapSource}
        src={iframeSrc}
        title={`${providerName} map showing Ashoka University, Sonipat`}
        loading="lazy"
        referrerPolicy="no-referrer"
        allowFullScreen
        onLoad={() => {
          setMapReady(true);
          setShowFallback(false);
        }}
        onError={() => {
          if (mapSource === "google") {
            setMapSource("openstreetmap");
            setMapReady(false);
          } else {
            setShowFallback(true);
          }
        }}
      />
      {showFallback && <p className="map-wait">The map is taking a moment. You can open it in an app below.</p>}
    </div>
  );
}

export default function Contact() {
  return (
    <>
      <PageHead title="Talk to us">
        <p>Membership, partnerships, events, speakers or the Review. Write, and we'll point you to the right team.</p>
      </PageHead>

      <Paper>
        <a className="email" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <div className="contact">
          <div>
            <h2>Follow along</h2>
            <ul>
              <li>
                <a className="more" href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener">
                  Instagram, @ashokabusinessclub
                </a>
              </li>
              <li>
                <a className="more" href={LINKEDIN_URL} target="_blank" rel="noreferrer noopener">
                  LinkedIn, Ashoka Business Club
                </a>
              </li>
            </ul>
            <h2>Find us</h2>
            <address>
              Ashoka University
              <br />
              {ADDRESS[0]}
              <br />
              {ADDRESS[1]}
            </address>
            <ul>
              {MAP_LINKS.map(([name, url]) => (
                <li key={name}>
                  <a className="more" href={url} target="_blank" rel="noreferrer noopener">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <CampusMap />
        </div>
      </Paper>
    </>
  );
}
