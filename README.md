# Avishek Bhagat: newsprint to blueprint

Personal site for **@foodasylum__** and for my day job as a data scientist at **GE Aerospace**.

The top half is a riso-printed food zine: a thermal receipt, taped photos you can drag and flip, a film strip of reels and a kitchen ticket with page stats. As you scroll, a plate seen from above turns into a jet engine and the paper develops into a cyanotype blueprint. The bottom half is an engineering drawing, with an exploded engine you can pull apart, a parts list and a boarding pass for getting in touch.

It's plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Files

| File | What's in it |
|---|---|
| `index.html` | All the words: intro, kitchen ticket stats, parts list skills, boarding pass, email |
| `script.js` | Photo captions and reviews, reel links and play counts, and the ink themes (all at the top) |
| `style.css` | Layout, type and animation |
| `images/` | Food photos and reel covers (see `images/README.md` for file names) |

## Things to fill in

Search the files for `[` to find every placeholder.

- **Email:** two places in the boarding pass in `index.html`.
- **Stats:** the kitchen ticket in `index.html`, from your Instagram professional dashboard.
- **Skills:** the parts list in `index.html`, one per engine stage.
- **Photos:** `PHOTOS` in `script.js` for dish, place, a one-line review and a score; images go in `images/`.
- **Reels:** `REELS` in `script.js` for each reel's link and play count.
- **Default ink:** change `DEFAULT_INK` in `script.js`. Visitors can switch inks with the Ink tab, and the site remembers their pick.

## Hosting

This repository is published with GitHub Pages at https://avishekbhagat.github.io/.
Every commit to `main` redeploys the site, usually within a minute.
