# Homepage design directions

Reference for the 2026-12 redesign. The site is built as direction 4, the Evening
Edition. The cinematic intro was kept. Working versions of all four are in
`prototypes/`: run the frontend dev server and open
`/documentation/design-directions/prototypes/pink-paper.html`.

## 1. Pink Paper

![Pink Paper homepage](1-pink-paper.jpg)

- **Drawn from:** Drishti, the news reader. Its newspaper layout was chosen over a dashboard.
- **Idea:** the club publishes a Review, so the site reads like an Indian business daily on salmon paper.
- **Type:** Libre Caslon Condensed headlines, Libre Franklin text.
- **Colour:** paper `#F8D6C4`, sheet `#FCE8DC`, ink `#1F1A1E`, blue `#2B2F8F`, hairline `#D9AE99`.
- **Worth keeping:** uneven story columns, thin rules, nibbl. as a printed advert.

## 2. The Board

![The Board homepage](2-the-board.jpg)

- **Drawn from:** Pawsitive's thick outlines, hard shadows and tilts, plus the club's Monopoly event.
- **Idea:** the homepage is a board of 18 squares. Rolling the dice moves a pawn to a real page.
- **Type:** Bricolage Grotesque, with Caveat for handwriting.
- **Colour:** felt `#BFE3CB`, ink `#14201A`, red `#C8321E`, blue `#1E5FC9`, yellow `#FFC93C`.
- **Worth keeping:** the dice, the pawn, objects that look as if you could pick them up.

## 3. After Hours

![After Hours homepage](3-after-hours.jpg)

- **Drawn from:** the intro, plus the plain monospace downloader site.
- **Idea:** stay in the dark after the intro and let the photographs supply the colour.
- **Type:** Archivo at expanded width, JetBrains Mono for dates.
- **Colour:** black `#050605`, white `#ECECE8`, grey `#A3A39E`.
- **Worth keeping:** edge-to-edge photos, pointing at a name to change the picture, no cut after the intro.

## 4. Evening Edition (all three merged, approved and built)

![Evening Edition homepage](4-evening-edition.jpg)

**Idea:** a newspaper already holds the other three: pages to read, photographs, and
a games page. The site is the club's evening paper lying on a dark table. The black
intro is the table, so the page never cuts away from it.

**One rule decides how anything looks:**

| The visitor will | Treatment | Comes from |
|---|---|---|
| Read it | Flat pink paper, serif headlines, thin rules | Pink Paper |
| Look at it | Photo edge to edge on the black table | After Hours |
| Play with it or pick it up | Thick outline, hard shadow, slight tilt | The Board |

**What merging changed**

- One type pair everywhere: Libre Caslon Condensed and Libre Franklin. The other four fonts are gone.
- One palette: table `#0B090A`, paper `#F8D6C4`, sheet `#FCE8DC`, ink `#1F1A1E`, blue `#2B2F8F`,
  gold `#F4B53F`. nibbl. keeps `#FCCEF6` and `#7F1069`. The Board's green, red and orange are gone.
- The board's centre now shows the photo and summary of whichever square is chosen, which is
  how After Hours handled department names.
- Bands on the board mean something: blue for departments and events, black for the Review, gold for lists.
- The tilted sheet straightens as it is scrolled over the opening photo.
- "Lights off" is the dark theme: the same paper read in the dark
  ([picture](4-evening-edition-lights-off.jpg)).

**Other pages, by the same rule**

| Page | Treatment |
|---|---|
| Review and articles | Read: full newspaper pages |
| Events and event pages | Look: photo on the table, details on a sheet below |
| Departments | Read, opening with a photo |
| Team | Look: portraits as prints on the table |
| nibbl. | Play: the advert opened out to a full page in its own colours |
| Join | Play: the board, limited to departments |
| Partners, contact | Read: classifieds page |

Tokens and shared pieces are in `src/index.css`. The lights are on by default, and
the visitor's choice is remembered.
