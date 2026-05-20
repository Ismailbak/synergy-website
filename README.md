# Synergy+ Marketing Website

Responsive marketing site for Synergy+ with mobile navigation, audience tabs, screenshot carousel, FAQ, and waitlist form.

## Run locally

Open `index.html` in your browser, or use a local server:

```bash
npx serve .
```

Then visit `http://localhost:3000` (or the port shown in the terminal).

## Structure

- `index.html` — homepage content and sections
- `assets/css/styles.css` — responsive layout and design
- `assets/js/script.js` — navigation, tabs, carousel, animations, waitlist
- `docs/website.md` — original marketing website plan

Waitlist submissions are stored in browser `localStorage` for demo purposes. Connect a backend or form service (Formspree, Netlify Forms, etc.) for production.

## Deploy

Upload the folder to Vercel, Netlify, or Cloudflare Pages as a static site.
