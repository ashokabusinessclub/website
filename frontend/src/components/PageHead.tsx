import type { ReactNode } from "react";
import { Photo } from "./Photo";

interface PageHeadProps {
  title: string;
  children?: ReactNode;
  /** Runs edge to edge below the title; the next sheet of paper overlaps it. */
  photo?: { src: string; alt: string; position?: string };
}

/** The opening of a page, set straight on the table. */
export function PageHead({ title, children, photo }: PageHeadProps) {
  const className = ["head", title.length > 34 && "long", photo && "has-photo"].filter(Boolean).join(" ");
  return (
    <header className={className}>
      <div className="head-text">
        <h1>{title}</h1>
        {children && <div className="head-side">{children}</div>}
      </div>
      {photo && (
        <figure className="head-photo">
          <Photo src={photo.src} alt={photo.alt} loading="eager" style={{ objectPosition: photo.position }} />
        </figure>
      )}
    </header>
  );
}
