# Style lock — Ashoka Business Club

Established: 2026-12-29. Replaces the green, rust and cream lock of 2026-09-02.
Source: the user's own projects (Drishti, Pawsitive, the intro), merged at the user's request.
Pictures and reasoning: `frontend/documentation/design-directions/README.md`.
Tokens in code: `frontend/src/index.css`.

## Idea

The club's evening paper, lying on a dark table. One rule decides every treatment:

- Read: flat pink paper, serif headlines, thin rules.
- Look: photos edge to edge on the black table.
- Play, or pick up: thick outline, hard shadow, slight tilt.

## Palette

- Table `#0B090A`, text on it `#F8D6C4`, soft text on it `#C9A597`.
- Paper `#F8D6C4`, sheet `#FCE8DC`, ink `#1F1A1E`, soft ink `#694739`, hairline `#D9AE99`.
- Inks: blue `#2B2F8F`, gold `#F4B53F`. nibbl. only: `#FCCEF6` and `#7F1069`.
- Lights off: paper `#231B1D`, sheet `#2E2426`, ink `#F8D6C4`, link `#B4B8FA`.

## Color contract

- Text-safe: ink on paper, sheet and gold; soft ink on paper and sheet; blue on paper and sheet;
  cream on blue; pink and soft pink on the table and on dark paper; nibbl. pair both ways.
- Never: blue on the table or on ink, gold on paper, hairlines as the only sign of state.

## Typography

- Headlines: Libre Caslon Condensed. Text: Libre Franklin. Both self-hosted.
- Montserrat is only for the intro wordmark.

## Motion

- Lives in `frontend/src/motion.css`, off for reduced motion. The intro is separate.
- It shows where something came from: paper slides onto the table and settles, prints are put
  down, months move the way you went. Interface motion stays under 300ms.
- Never hide content and wait for an animation to reveal it.

## Do not

- No gradients, eyebrow labels, pills, icons as decoration, centred heroes, rounded cards or Tailwind.
- Do not tilt or outline anything that is only for reading.
- Do not change the intro without asking.
