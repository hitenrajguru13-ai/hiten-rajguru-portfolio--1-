# Hiten Rajguru — Portfolio (multi-page)

Personal portfolio for **Hiten Rajguru**, a Canada-based UI/UX designer and creative
front-end developer. Built with semantic HTML5, modern CSS3, and vanilla JavaScript —
no framework, no build step. GitHub Pages friendly.

## Pages
```
index.html      Home     — light landing: hero + a few featured projects
projects.html   Projects — selected spreads + full filterable archive + video/motion modals
about.html      About    — profile photo, bio, skills, education & experience, résumé
contact.html    Contact  — email, socials (GitHub / Instagram / Email), and a contact form
```
All pages share `styles.css` and `script.js`. The little **stickman companion** at the
bottom follows your cursor and reacts when you click (tap on mobile).

## Run locally
```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish with GitHub Pages
1. Push this folder to a GitHub repository.
2. Settings → Pages → Deploy from a branch → `main` → `/root` → Save.
3. Live at `https://<username>.github.io/<repo>/`.
The included `.nojekyll` file makes sure every asset is served as-is.

## Things to replace (placeholders)
These are stand-ins — swap the file, keep the name, and it just works:

| What | File to replace |
|------|-----------------|
| Profile photo | Done — your real photo is at `assets/img/hiten-profile.jpg` |
| NaturCycle screenshot | `assets/img/placeholders/naturcycle.jpg` |
| Rajguru Villa screenshot | `assets/img/placeholders/rajguru-villa.jpg` |
| JavaScript Libraries screenshot | `assets/img/placeholders/js-libraries.jpg` |
| Logo (optional new one) | `assets/img/hiten-logo.png` |

Placeholder images show a dashed teal outline on the site so they're easy to spot.

## Instagram link
The Instagram icon currently points to `https://www.instagram.com/` as a placeholder.
Search `data-instagram` in the HTML files (it appears in each page's footer, and on the
contact page) and set the `href` to your profile, e.g.
`https://www.instagram.com/your.handle`.

## The stickman guide
The stickman is a roaming guide (logic in `script.js` `initStickman` + the `STICKMAN` /
shutter blocks in `styles.css`):
- **Follows your cursor** around the page, blinks, and looks where you look.
- **Points and reacts** at projects with matching gestures + the project name: phone for
  UI/UX, a can he drinks for BLITZ, a camera for video, a spin for 3D.
- **Clicks with you**, and says **"Tap it"** on links.
- **Projects welcome** — a shutter rolls up and he says "Welcome to my projects!".
- A **"Guide" toggle** (bottom-right) hides/shows him; the choice is remembered. Under
  reduced-motion he stays still.

To hide him on a page, delete that page's `<div class="stickman-stage">`.

## Editing tips
- Contact email lives in the HTML and in the `EMAIL` constant in `script.js`.
- Add an archive project: copy a `.work-card` block in `projects.html` and set
  `data-cats` (`uiux`, `web`, `video`, `3d`, `branding` — space-separate multiples).
- Rotating hero roles: the `roles` array in `script.js`.
- The stickman is defined entirely in `script.js` (`initStickman`) + the
  `STICKMAN COMPANION` block in `styles.css`. Remove the `<div class="stickman-stage">`
  from a page to hide it there.
