import type { ReactNode } from "react";

interface PaperProps {
  id?: string;
  title?: string;
  intro?: string;
  className?: string;
  children: ReactNode;
}

/** A sheet of the paper, for anything meant to be read. */
export function Paper({ id, title, intro, className = "", children }: PaperProps) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={`paper ${className}`}>
      {title && <h2 className="paper-title">{title}</h2>}
      {intro && <p className="paper-intro">{intro}</p>}
      {children}
    </section>
  );
}
