# Working on this repo

## Security rule (from Avishek, non-negotiable)

This repo is public. **Never commit anything that could expose or weaken access to Food Asylum's accounts**: no access tokens, passwords, app secrets, session cookies, login links, private insights exports, phone numbers or recovery details, not even temporarily, in any file, commit message, log or workflow output. Credentials only ever go in GitHub's encrypted Actions secrets. If keeping something safe would mean taking the website down, take it down. If a secret is ever committed by mistake, treat it as leaked: revoke it at Meta first, then remove it.

- The Instagram token lives only in the `IG_TOKEN` Actions secret. Scripts must never print it, write it to a file, or put it in a URL that gets logged.
- The daily workflow uses only official GitHub actions (`actions/checkout`, `actions/setup-python`). Don't add third-party actions to a workflow that can read secrets.
- Exception approved by Avishek on 30 Dec 2026: the public contact emails (foodasylum70@gmail.com on the Food Asylum side, avishekbhagat.aiml.07@gmail.com on the data science side) and the WhatsApp chat link on both sides may stay, as may the GitHub profile link (github.com/avishekbhagat) on the data science side. Nothing else personal goes in.
- Employer compliance (from Avishek): don't name his team or function, and don't describe GE Aerospace projects or anything from his resume. Keep the data science side to general areas of work (AI tools and agents, machine learning, analytics), with no project detail. The one finance mention allowed is Avishek's own joke line, "I understand finance too. At least, I think so." Approved by Avishek on 30 Dec 2026: the Experience and Education lists may show job titles, employers, dates and locations as they appear on his LinkedIn (no skill tags), plus DPS Siliguri for school; still no descriptions of what he works on.
- Ask for the narrowest Instagram permissions that work (read-only basic profile and insights). Never request publishing, messaging or comment-management permissions.


This is Avishek Bhagat's personal site, served by GitHub Pages from `main`.

The design template is **locked** (snapshot branch `template-v1`, never push to it). Read `DESIGN.md` before changing anything.

- Content changes are welcome: text, photos, projects, experience, numbers, links. Use the patterns in DESIGN.md's "Adding content" section so new items pick up the same look and motion.
- Don't change colours, fonts, layout, section order, motion timings or the 3D scenes unless Avishek explicitly asks for a design change. If a request would need one, say so and ask first.
- Keep it plain HTML, CSS and JavaScript with no build step. Libraries stay bundled in `vendor/`.
- When you change `style.css` or any file in `js/`, bump the `?v=` stamp in `index.html` (two places) and in the `import()` calls in `js/main.js`, so visitors get the new files at once instead of a cached copy.
## How changes go in (agreed with Avishek, 30 Dec 2026)

- Never commit or push straight to `main`. Every change goes on its own branch named for what it does (for example `reels-cylinder-width`, `fix-hero-contrast`).
- Open a pull request into `main` with: what changed and why, before and after screenshots for anything visual, and the local test result (both sides and the flip, no console errors).
- Avishek (30 Dec 2026): "merge, don't ask". Once a PR is tested (both sides, the flip, phone and desktop, no console errors), merge it yourself and tell him it's live. Still ask first for anything that touches secrets, the workflow, the template lock or the compliance rules. Squash merge.
- Pushing to `main` deploys the live site within about a minute, so a merge is a release.
- Never push to `template-v1`.

- Before pushing, load the site through a local server (`python3 -m http.server`) and check both sides and the flip for console errors.
