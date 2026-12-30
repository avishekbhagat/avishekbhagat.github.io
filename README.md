# Avishek Bhagat

A two-sided personal site. The front is my data science portfolio, led by a live 3D globe of flight routes out of Bengaluru. Press **Food Asylum** (or the `F` key) and the whole site flips over in 3D to my food page, with a 3D bowl of ramen you can tap to toss the toppings.

Live at https://avishekbhagat.github.io/. Link straight to the food side with https://avishekbhagat.github.io/#food-asylum.

Plain HTML, CSS and JavaScript with no build step. Three.js is bundled in `vendor/`, so the site doesn't depend on any CDN.

## Files

| File | What's in it |
|---|---|
| `index.html` | All the words on both sides: projects, experience, stats, contact |
| `js/main.js` | Reel and photo lists (top of the file), the flip, card tilt, count-up numbers |
| `js/globe.js` | The globe; edit `CITIES` to change the routes |
| `js/bowl.js` | The ramen bowl |
| `js/land.js` | Continent dots for the globe (generated, don't edit) |
| `style.css` | Colours, type and layout for both sides |
| `images/` | Food photos and reel covers |

## Fill in

Search for `[` to find every placeholder:

- **Projects, tools and experience** in `index.html`.
- **Email**, used on both sides in `index.html`.
- **Instagram insights** (reach, engagement) on the food side in `index.html`.
- **Photos and reels**: images go in `images/`, captions and links in `js/main.js`.

Every commit to `main` redeploys the site within a minute or two.
