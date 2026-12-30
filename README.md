# Avishek Bhagat

A two-sided personal site with smooth, cinematic motion.

- **Front:** my data science work in finance at GE Aerospace. Black and white, a slow monochrome globe that rises like a horizon, a pinned story that reveals line by line while forecast cards drift past in 3D, swipeable project panels and an experience section that fades the page to light.
- **Back:** Food Asylum. The bottom bar (or the `F` key) flips the whole site over in 3D. Warm off-white and charcoal, a 3D ramen bowl you can tap, a food photo that grows to full screen as you scroll, swipeable reels and plates, and counters for the Instagram numbers.

Live at https://avishekbhagat.github.io/. Link straight to the food side with https://avishekbhagat.github.io/#food-asylum.

Plain HTML, CSS and JavaScript with no build step. Three.js (3D) and Lenis (smooth scrolling) are bundled in `vendor/`.

## Files

| File | What's in it |
|---|---|
| `index.html` | All the words on both sides: story lines, projects, experience, stats, contact |
| `js/main.js` | Reel and plate lists (top of the file), scroll scenes, reveals, the flip |
| `js/globe.js` | The globe; edit `CITIES` to change the routes |
| `js/bowl.js` | The ramen bowl |
| `js/land.js` | Continent dots for the globe (generated, don't edit) |
| `style.css` | Colours, type, layout and transitions |
| `images/` | Photos (see `images/README.md` for names) |

## Fill in

Search for `[` to find every placeholder: projects and tools, experience, email (both sides), Instagram reach, and photo captions and reel links in `js/main.js`.

Every commit to `main` redeploys the site within a minute or two.
