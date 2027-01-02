# Design template: locked

Locked on 30 December 2026 as the **template-v1** branch. This file describes the look and motion of the site.
Content (text, photos, projects, numbers) can change freely. The template below doesn't change unless Avishek asks for a redesign.

To see the original locked version at any time: https://github.com/avishekbhagat/avishekbhagat.github.io/tree/template-v1

## Structure

One page, two sides, joined by a 3D flip.

| Front: data science (opens first) | Back: Food Asylum |
|---|---|
| Hero: name, one-line role, two buttons, rising globe | Hero: serif title, one line, follow button, 3D ramen bowl |
| Pinned story: four lines reveal one at a time, three floating data science cards | Pinned photo: a framed photo grows to full screen, phone and stat chips float past |
| Selected work: swipeable dark panels | Latest reels: phone-framed 9:16 cards |
| Experience: page fades to light grey | Numbers: page fades to charcoal, counters |
| Let's talk: huge centred line, contact buttons | Recent plates: swipeable 4:5 cards |
| | Bring me to your table: collab contact |

The sticky bar at the bottom flips between sides on both. The `F` key flips too. `#food-asylum` opens the back side directly.

## Approved changes since the lock (30 December 2026)

Avishek asked for these, so they are part of the template now:

- Latest reels run full width: three phones sit flat across the front (one on phones), and the rest bend away round a cylinder out to both page edges (`#cylWrap`). It turns about three reels as the section scrolls past, moves with drag, swipe or the arrow buttons, snaps to the nearest reel, and drifts slowly after 4 s idle. The flat reels show their name (dark, semibold) and numbers. Ten latest reels.
- The food hero copy has a soft paper-coloured glow behind it and a darker subtitle, so it reads clearly over the cover wall.
- Reels and Most watched show the whole 9:16 cover inside a phone frame (`.phone-card`) that tilts in 3D on hover. Most watched adds large outlined rank numerals.
- A faint, slowly drifting wall of reel covers sits behind the Food Asylum hero at 13% opacity (`.cover-wall`).
- New section after Most watched: **Where I'd send you**, a searchable, filterable guide to every place filmed since 2022 (`data/guide.json`), 12 cards at a time.
- The collab section lists the top 20 brands and offers email, WhatsApp, Instagram and YouTube (coming soon).

## Colour

| Token | Front | Back |
|---|---|---|
| Background | `#000000` | `#F3EFE8` |
| Text | `#FFFFFF` | `#1A1A1A` |
| Muted text | `#8D8D8D` | `#6B645B` |
| Lines | white at 16% | charcoal at 15% |
| Alternate section | `#EDEBE7` with black text (Experience) | `#161514` with `#F3EFE8` text (Numbers) |
| Panels | `#111111` | photos carry the colour |

No accent colours on either side. The only colour comes from photos, the ramen bowl and the flip coin.

## Type

- **Front:** Geist, weight 500, tight tracking (−0.045em to −0.055em on headlines). Hero name 64–188 px, section titles 44–104 px.
- **Back:** Instrument Serif for headlines and numbers, Geist for body text.
- Body text 18 px, muted colour, line length under about 50 characters in heroes.
- Sentence case everywhere. No all-caps labels, no eyebrow labels above headings.

## Motion

- Smooth scrolling with Lenis (`lerp 0.085`) on each side.
- Headlines slide up word by word: 1.2 s, `cubic-bezier(.16,1,.3,1)`, 70 ms between words.
- Paragraphs and buttons fade in from a 10 px blur and a 36 px rise: 1.1 s, same curve.
- Pinned scenes are driven by scroll position, never by timers.
- Section colour changes take 0.9 s.
- The flip takes 1.6 s, `cubic-bezier(.76,0,.24,1)`, and pulls back 260 px in depth at the turn.
- Buttons: a colour fill wipes up on hover over 0.6 s and presses to 97% on click.
- Reduced-motion users get everything shown at once, with no smooth scroll and no flip animation.

## 3D

- **Globe** (`js/globe.js`): monochrome dot continents, white routes from Bengaluru, slow spin, drag to rotate, rises as you scroll the hero.
- **Ramen bowl** (`js/bowl.js`): red bowl, cream glaze, steam, mouse tilt, tap to toss toppings, rises as you scroll.
- Both stop rendering when their side isn't showing.

## Adding content without breaking the template

- **New project:** copy an `<article class="panel dark">` block in `index.html`.
- **New role:** copy an `<li data-reveal>` in the Experience list.
- **New reel or plate:** add a line to `REELS` or `PLATES` at the top of `js/main.js`, and the image to `images/`.
- **New stat:** copy a `<div class="num" data-reveal>` in the Numbers section.
- New headings get `data-split` for the word reveal; new paragraphs and buttons get `data-reveal`.

- Featured photo scene (`#b-plate`, 200vh): the photo fills the screen, blurred, slightly dim and zoomed; one scroll into the scene starts a timed focus pull (about 2.6 s, no further scrolling needed) like a camera finding focus, and it replays if you scroll back above it. Numbers fade in one after another and drift slowly; the phone shows one reel in front with two peeking out behind.
- The flip switch is a pill in the bottom-right corner on every screen size.
- Soft stop: a hard scroll from the food hero lands on the photo scene and holds about 1.7 s while it comes into focus, then scrolling resumes. Nav-link jumps pass straight through. Re-arms when you scroll back to the hero.
- Top bar colour comes from each section's theme (no blend mode, for Safari); it turns white over the full-screen photo. On phones it has a soft fade of the page colour so it never sits on text, and faces leave room at the bottom for the switch pill.
- Images load lazily: only on the side being viewed, a little before they scroll into view (js/main.js `lazy()`). New images should use `.ph[data-img]` or call `lazy()` so they follow the same rule.
- Share card: images/og.jpg (1200x630), icons: favicon.svg, favicon.ico, apple-touch-icon.png (the flip coin on black). If the domain changes, update og:url and og:image and regenerate the card's URL line.
- Top-20 brands are buttons that open an engagement card (`#brandCard`, a <dialog> outside the faces): views, likes, comments, average per reel or engagement rate, each reel with its numbers, and links to the top reel and the brand's Instagram. Data: `brands[].stats` in data/guide.json.
- Playground (`#f-play`, data science side, after What I do): side projects, each a `.project` card with an image, number, title, one paragraph, tags and two buttons (Try it, Code on GitHub). The dashed `.project.soon` card holds the next slot. Three equal cards a row (Avishek, 2 Jan 2027), two below 960px, one below 640px; sizes scale with the window up to 2600px. Projects live in their own repos and are served at avishekbhagat.github.io/<repo>/.
