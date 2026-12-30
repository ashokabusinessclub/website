import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ringSize, ringPosition } from "@/lib/board";
import { photoSrcSet } from "@/lib/photos";
import { Photo } from "./Photo";
import "./Board.css";

export interface Square {
  title: string;
  text: string;
  to: string;
  action: string;
  photo?: string;
  /** Print the photo on the square itself, not only in the centre. */
  pictured?: boolean;
  tone?: "blue" | "gold" | "band" | "nibbl";
  /** An application form, offered next to the link. */
  applyUrl?: string;
}

interface BoardProps {
  /** Clockwise from the top left. */
  corners: [Square, Square, Square, Square];
  squares: Square[];
  prompt: { title: string; text: string };
}

const DOTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const VIEW_SIZES = "(max-width: 860px) 90vw, 35vw";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const roll = () => 1 + Math.floor(Math.random() * 6);

function Die({ value }: { value: number }) {
  return (
    <span className="die" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} data-dot={DOTS[value].includes(i) || undefined} />
      ))}
    </span>
  );
}

export function Board({ corners, squares, prompt }: BoardProps) {
  const [cols, rows] = ringSize(squares.length);
  const top = cols - 2;
  const side = rows - 2;
  const ring: { square: Square; corner: boolean }[] = [];
  let next = 0;
  corners.forEach((corner, i) => {
    ring.push({ square: corner, corner: true });
    const run = i % 2 === 0 ? top : side;
    squares.slice(next, next + run).forEach((square) => ring.push({ square, corner: false }));
    next += run;
  });

  const boardRef = useRef<HTMLDivElement>(null);
  const pawnRef = useRef<SVGSVGElement>(null);
  const alive = useRef(true);
  const [at, setAt] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const [rolled, setRolled] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [face, setFace] = useState(5);
  const [said, setSaid] = useState("");

  const shown = rolling ? null : (pointed ?? (rolled ? at : null));
  const square = shown === null ? undefined : ring[shown]?.square;

  const spot = useCallback((index: number) => {
    const el = boardRef.current?.querySelectorAll<HTMLElement>(".square")[index];
    return el ? { x: el.offsetLeft + el.offsetWidth - 50, y: el.offsetTop + 16 } : { x: 0, y: 0 };
  }, []);

  // Fetch the photos as soon as someone reaches for the board, so the centre never waits for one.
  const fetched = useRef(false);
  const fetchPhotos = () => {
    if (fetched.current) return;
    fetched.current = true;
    ring.forEach(({ square: { photo } }) => {
      if (!photo) return;
      const image = new Image();
      image.sizes = VIEW_SIZES;
      image.srcset = photoSrcSet(photo) ?? "";
      image.src = photo;
    });
  };

  const place = useCallback(
    (index: number) => {
      const { x, y } = spot(index);
      if (pawnRef.current) pawnRef.current.style.transform = `translate(${x}px, ${y}px)`;
    },
    [spot],
  );

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board || rolling) return;
    place(at);
    const observer = new ResizeObserver(() => place(at));
    observer.observe(board);
    return () => observer.disconnect();
  }, [at, place, rolling]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const play = async () => {
    if (rolling) return;
    const value = roll();
    const landing = (at + value) % ring.length;
    setPointed(null);
    setRolling(true);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < 5; i += 1) {
        setFace(roll());
        await wait(55);
      }
      setFace(value);
      for (let step = 0; step < value && alive.current; step += 1) {
        const from = spot((at + step) % ring.length);
        const to = spot((at + step + 1) % ring.length);
        const hop = pawnRef.current?.animate(
          [
            { transform: `translate(${from.x}px, ${from.y}px)` },
            { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - 24}px)` },
            { transform: `translate(${to.x}px, ${to.y}px)` },
          ],
          { duration: 200, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" },
        );
        // Background tabs pause animations; never let that leave the die stuck.
        await Promise.race([hop?.finished, wait(320)]);
        place((at + step + 1) % ring.length);
        hop?.cancel();
      }
    }

    if (!alive.current) return;
    setFace(value);
    setAt(landing);
    setRolled(true);
    setRolling(false);
    setSaid(`You rolled ${value}: ${ring[landing].square.title}. ${ring[landing].square.text}`);
  };

  return (
    <div
      ref={boardRef}
      className="board"
      style={{ "--cols": cols, "--rows": rows, "--inner": rows - 2 } as React.CSSProperties}
      onPointerEnter={fetchPhotos}
      onFocus={fetchPhotos}
      onPointerLeave={() => setPointed(null)}
    >
      <div className={square?.photo ? "board-view" : square ? "board-view no-photo" : "board-view no-photo prompt"}>
        <div className="board-text">
          {/* Keyed so that a new square's text and photo move into place. */}
          <div key={square?.to ?? "prompt"} className="board-copy">
            <h3>{square?.title ?? prompt.title}</h3>
            <p>{square?.text ?? prompt.text}</p>
          </div>
          <div className="actions">
            {square?.applyUrl && (
              <a className="btn" href={square.applyUrl} target="_blank" rel="noreferrer noopener">
                Apply
              </a>
            )}
            <button type="button" className="btn gold" onClick={play} aria-disabled={rolling}>
              <Die value={face} />
              Roll the die
            </button>
            {square && (
              <Link className="more" to={square.to}>
                {square.action}
              </Link>
            )}
          </div>
        </div>
        {square?.photo && (
          <figure key={square.to} className="print">
            <Photo src={square.photo} alt="" sizes={VIEW_SIZES} loading="eager" />
          </figure>
        )}
      </div>

      {ring.map(({ square: item, corner }, i) => {
        const [row, col] = ringPosition(i, cols, rows);
        return (
          <Link
            key={item.to + item.title}
            to={item.to}
            className={["square", item.tone ?? "blue", corner && "corner"].filter(Boolean).join(" ")}
            style={{ gridArea: `${row} / ${col}` }}
            data-on={shown === i || undefined}
            onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(i)}
            onFocus={() => setPointed(i)}
            onBlur={() => setPointed(null)}
          >
            {item.pictured && item.photo && <Photo src={item.photo} alt="" sizes="(max-width: 860px) 33vw, 17vw" />}
            <b>{item.title}</b>
          </Link>
        );
      })}

      <svg ref={pawnRef} className="pawn" viewBox="0 0 44 58" aria-hidden="true">
        <path
          d="M22 3a11 11 0 0 1 7 19.500c1 9 4 15 9 20v12H6V42.500c5-5 8-11 9-20A11 11 0 0 1 22 3Z"
          fill="#f4b53f"
          stroke="#1f1a1e"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <p className="sr-only" role="status">
        {said}
      </p>
    </div>
  );
}
