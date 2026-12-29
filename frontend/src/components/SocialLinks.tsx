import { INSTAGRAM_URL, LINKEDIN_URL } from "@/lib/site";
import { InstagramIcon, LinkedInIcon } from "./icons";

const SOCIALS = [
  { name: "Instagram", handle: "@ashokabusinessclub", url: INSTAGRAM_URL, Icon: InstagramIcon },
  { name: "LinkedIn", handle: "Ashoka Business Club", url: LINKEDIN_URL, Icon: LinkedInIcon },
];

export function SocialLinks({ handles = false }: { handles?: boolean }) {
  return (
    <ul className="socials">
      {SOCIALS.map(({ name, handle, url, Icon }) => (
        <li key={name}>
          <a className="social" href={url} target="_blank" rel="noreferrer noopener">
            <Icon />
            <span className="more">{handles ? `${name}, ${handle}` : name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
