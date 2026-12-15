## 2026-12-15

- **The reader was 40px wider than the window and never centred.**
  body, .main, .main-wrapper and .hpmeta are 100vw with margin and
  padding on top under content-box, so the document overflowed and sat
  28px to the right; and the layout always keeps a second column for the
  apparatus even when every apparatus section is off, so the text was
  centred on the leftovers rather than on the page. Four declarations and
  a small sync, injected from our own shell rather than written into
  default.css, which Max regenerates. The gear's close icon was missing
  too and is drawn now.

- **The reader's five illustrations were all dead links, and now work.**
  They are served from resources/ under the exact names the generated
  index.html asks for, so Max's next delivery cannot break them: his file
  is left byte for byte as he sent it. The three films are on the
  project's YouTube channel as well, unlisted, for the day the reader
  embeds them instead of linking.

- **The edition's two typefaces were missing, and now are not.**
  default.css has asked for fonts/Adishila.ttf and fonts/Mukta-Regular.ttf
  since the move, but there was no fonts folder at all: two 404s on every
  load, and the verses were set in whatever the browser had to hand.
  Adishila (the Devanagari of the verses) comes from the author's own
  site, Mukta (the body text) from the Google Fonts repository under the
  OFL. Both licences sit beside them: Adishila's requires the file to be
  passed on together with its licence, and permits embedding in a website
  but no sale. The font files themselves are unmodified.

- **Editorial Matters opens over the reader, and the reader fits a phone.**
  Nils Liersch's points 2 and 3. His snippet turned out to be aimed at our
  own files after all: the reader's shell at hp/reader/index.html is ours,
  and Max's generator only rewrites what is inside hp/reader/edition/, so
  there was nothing to wait for. Parts 1, 2, 3 and 5 give the link, the
  overlay and its script; part 4 is the phone fix. Parts 6 and 7 do belong
  to Max's generated CSS and still wait for his files.
- The phone fix measured: at 390x660 the header was 144px and is now 76px,
  which gives the reader 584px of the 660 instead of around half, and
  100dvh stops iOS Safari cutting the bottom off. His CSS was merged
  rather than pasted: his `body.reader-page` rule would have dropped our
  flex column.

- **Printed Edition: 2027, with its citation.** Nils Liersch, 10 December: the
  book has slipped, so "by the end of 2026" becomes "in 2027", and the page now
  carries the full reference as he sent it (Birch, Demoto, Hanneder, Liersch and
  Mallinson, Collection Indologie, Haṭha Yoga Series, IFP/EFEO, forthcoming
  2027).
- **The start page warns that the old address is going.** He switches
  hathapradipika.online off on 23 February 2027, so a short notice at the top of
  /hp/ names the date and points at this site.
- **Editorial Matters is published** at /hp/reader/editorial/, the self-contained
  page he sent: the editorial matter of the printed edition, with the
  manuscripts collated and how to read the apparatus. It is reached for now from
  the Printed Edition page. The link inside the reader, the overlay and the
  iPhone fix wait for Max's edition files, because his generator rewrites the
  reader's own menu.
- Both overrides live in build/build_hp.py, so a rebuild keeps them.

## 2026-09-16 (later)

- **The site fits a phone again.** Two pages scrolled sideways.
  On Team it was a single word: Pāṇinīyavyākaraṇodāharaṇakośa is about
  370px wide and has nowhere to break, so it set the page's minimum
  width and pushed everything across. `overflow-wrap: anywhere` on the
  main column fixes the whole class of problem, Sanskrit compounds being
  everywhere here; `break-word` does not, because it leaves the minimum
  width alone. On Libraries the institution grid asked for 290px columns
  whatever the screen, so two of them needed 655px. One column below
  700px.
- **Team cards are laid out for a phone properly**, not merely made to
  fit: the photograph and the name sit side by side, and the biography
  runs the full width beneath. It used to be a ~210px column of text
  beside the photograph, which was unreadable at this length. Name and
  role are wrapped in `.member-head` to make that possible.
- All twenty pages of both sites were measured at 375px: none scrolls
  sideways now.

## 2026-09-16

- **The HP imprint no longer carries a colleague's private details.**
  Nils Liersch asked, through the PI, to be taken off it: the page was a
  German Impressum made out to him personally, with his home address,
  tax number and mobile number, sitting on an Oxford domain. It now
  names Maria Iontseva as website operator and Professor Mallinson as
  responsible for the content, with his Oxford e-mail and no telephone.
  The § 55 Abs. 2 RStV citation went with it, superseded by § 18 MStV in
  2020 and not required of a site run from Oxford.
- The privacy policy carried the same address and a student e-mail in
  its data controller block, which the PI had not noticed. Changed to
  match. He stays named as a project member on the home and team pages,
  which is as it should be.

## 2026-09-02

- **The map's tiles come from Esri now, not CARTO.** CARTO began
  stamping "API KEY REQUIRED" across its free Positron tiles, and did
  it inside the image while still answering 200, so nothing failed and
  the map simply looked broken. Esri's Light Gray Canvas needs no key
  and no account: land and place names as two layers, sharpened on
  high-density screens with detectRetina since it has no @2x tiles.

## 2026-08-16

- **The Haṭhābhyāsapaddhati film is off the site**, at the PI's request
  (14 August: "Please take the Haṭhābhyāsapaddhati films off the website.
  It may only be temporary."), after Jason Birch reported that the files
  are unedited footage. The entry is kept in build/films.py as WITHHELD,
  so putting it back is moving one block. The YouTube uploads themselves
  are untouched and still unlisted.

# Changelog — Light on Haṭha Yoga site

## 2026-08-07

- **The intake workflow no longer loses a change when two land at once.**
  Deleting two photographs in a row made the second run push onto a
  remote that had already moved; git refused and the run failed. It now
  starts again from the current remote and redoes the work, up to five
  times. Everything it does is derived from build/uploads.json and the
  pending batches, so redoing it is safe.

- **An uploaded place now gets its own page**, like Hampi or Shringeri:
  breadcrumb back to the Gallery, the place as a heading, how many
  photographs and who sent them, and the same thumbnail grid and
  lightbox. The card under “Photographs by site” opens it, and the map's
  “All N photographs” link works again. Written by the intake workflow
  from build/uploads.json, because the site's own pages come from a
  WordPress mirror that a workflow cannot reach; when the last
  photograph of a place goes, its page goes with it.

- **Uploaded places now appear under “Photographs by site” too**, not
  only on the map. They have no page of their own, so the card opens the
  place on the map instead; the strip's “All N photographs” link, which
  used to point at a page that does not exist, is hidden for them.
- The intake workflow rewrites the cards as well as the map data, and the
  result is byte-identical to a full local rebuild.

## 2026-08-06 (later)

- **Podcasts tab: the standfirst removed.** The line counting the
  episodes and their span went; the list speaks for itself.

- **Podcasts, as a second tab on the Films page** (PI asked whether we could
  gather the team's podcast appearances — we can). 35 audio episodes,
  2014–2026, grouped by person with Jim first, laid out like the
  publications page: year on the left, episode linked, show and date beneath.
  Films stays the default tab; `/hyp/films/#podcasts` links straight to the
  other one. Keyboard-operable, and without JS both panels simply show.
  - Excluded: two paragliding interviews with Jim (not about the project),
    one Singleton episode whose host site is gone (Wayback only), and Gupta,
    who has no podcast appearances.
  - Two episodes are not in English and say so in the line (Spanish, Italian).
  - Every URL was fetched and confirmed; the six keenonyoga.com links answer
    403 to scripts but load fine in a browser.

## 2026-08-06

- **Films: "Final" dropped from the symposium video's title** (PI: it was
  filmed near the start of the project, not at its end).
- **HP printed edition: text replaced with the PI's wording** — the book has
  been accepted by the EFEO in Pondicherry and is due by the end of 2026
  (the old paragraph promised a 2026 Paris launch that has been superseded).
- Podcasts: the PI asks whether we can gather the team's podcast
  appearances — parked for a separate conversation with MI.

Kept by Maria (with Claude) from 4 Aug 2026 onwards; one entry per shipped
change, newest first. Earlier work (July 2026: Project Publications heading,
gallery lightbox, Film section, Jason's and Mark's publication lists, Jason's
bio/photo) predates this log — see `git log` for that history.

## 2026-08-05

- **Fieldwork map on the Gallery page** (PI request). An interactive map of
  India above the site cards, under a "Fieldwork map" heading, with
  "Photographs by site" heading the folders below it: every photograph is a
  point, points cluster as they overlap, and a pin opens a card with a
  thumbnail, the site, the region, the date of the shoot and a link into that
  site's folder. The map *complements* the folders, it does not replace them.
  - **Draws on load**, with retina (@2x) tiles so the basemap stays crisp.
    Note this means the tile server sees a visitor's IP as soon as the gallery
    opens — worth a line in the site's privacy notice before handover.
  - **Self-hosted** Leaflet + MarkerCluster in `assets/vendor/` (204 KB), our
    own markers, no CDN — the site stays a set of plain static folders.
    Leaflet is only linked on the page that actually has a map.
  - **Tiles**: CARTO Positron over OpenStreetMap data, attributed as required.
  - **Dates come from the photographs' own EXIF** (Kadri 6–8 March 2016,
    Hampi 11–14 March, Panhale Kaji 17 March). No photograph carries GPS — the
    Sony A7 used for the fieldwork has no GPS module — so each one currently
    sits on its site's point. `build/places.py` already reads per-photo GPS
    and honours a manual `PHOTO_COORDS` override, so genuine per-photograph
    clusters appear as soon as located photographs arrive.

- **Films now play in a large lightbox, not inside the small card.** Clicking
  a card opens a full-width 16:9 player (up to 1100px) over a dimmed page,
  with the title and source on two lines beneath it and an n/m counter.
  Arrows step through the videos of that section, Esc closes and stops
  playback, focus is trapped and returns to the card. Same behaviour as the
  photo gallery, so the site works one way throughout.
- **The Haṭhābhyāsapaddhati film is live on the Films page.** All six parts
  uploaded to the project's own YouTube channel
  ([@lightonhathayoga](https://www.youtube.com/@lightonhathayoga), a Brand
  Account so ownership can be handed on) as **unlisted**: they play from the
  site but are not listed on YouTube. The "Coming soon" placeholders are gone;
  every card is click-to-play through youtube-nocookie like the rest.
  Original numbering kept (1–5, 7) — part 6 is still missing.

## 2026-08-04

- **Roots of Yoga: out of the nav menu, into the bibliographies** (PI
  request). The menu item is gone from all HYP pages; the book itself is now
  a 2017 entry in both Jim's and Mark's book lists (chronological order),
  each linking to the book's page, which still exists at its old address —
  nothing breaks, incl. the "Publication of Roots of Yoga" link on Events.
- **Films page: the PI's curated YouTube list is live** (PI email "YouTube
  videos", 4 Aug 2026). 41 videos in 8 sections — the HYP Final Symposium
  first ("top billing" per the PI), then The Haṭhābhyāsapaddhati Film
  (6 "Coming soon" cards awaiting MI's YouTube uploads of the Drive files),
  Roots of Yoga, one section per team member, Further Viewing, and a link to
  the SOAS Centre of Yoga Studies channel. Every id verified alive; display
  titles editorially normalised from the real YouTube titles. Cards are
  click-to-play via youtube-nocookie (assets/films.js) — no YouTube cookies
  before the visitor presses play; without JS they are plain YouTube links.
  Known gaps for the PI: 5 links in his email arrived corrupted, 1 video is
  dead/private (r9rl5gM9S8o), 2 playlist links kept as single videos.
- **Gallery: film placeholder removed** (PI request). The "Coming soon" film
  card and the section headings are gone — the gallery is photos-only again;
  the film now lives solely under Films. A gallery redesign is planned.
- **Nav: Gallery moved after Publications; new FILMS section** (PI request).
  Menu order is now Home, Team, Publications, Gallery, Films, Events,
  Resources, Libraries, Blog. New page `hyp/films/` says "Coming soon." —
  wired to list the films from `build/films.py` once the embeds exist.
- **Publications: Daniela's section moved above Gupta's** (PI request).
  Order is now Birch, Mallinson, Singleton, Bevilacqua, Gupta.
- **Events: all verbs to past tense** (PI request). The 2019 entries were
  written before the events happened ("is presenting", "will be holding", …);
  all 12 phrases now read as past ("presented", "held", "were at", "hosted").
  Also fixes the original site's typo "is presentation the paper".
  Done in `build/events.py` so it survives rebuilds.
- Changelog started.
