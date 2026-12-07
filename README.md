# qich3n.me

Personal site of **Qi Chen**: software engineer, full-stack by trade, AI engineering by training.

The site "boots" like an old terminal: the loading screen runs through my history, then the screen switches off like a CRT and reveals the page. Press <kbd>/</kbd> anywhere to open a working terminal (`help`, `projects`, `cd work`, `theme green`, `sudo hire qi`, …).

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Edit content

Everything about me (bio, work, projects, skills, education, links, and the boot-screen lines) is in [`src/data.js`](src/data.js). Images live in `src/assets/images/`.

## Structure

| Path                            | What it is                                                         |
| ------------------------------- | ------------------------------------------------------------------ |
| `src/data.js`                   | All site content                                                   |
| `src/components/BootScreen.jsx` | The loading animation                                              |
| `src/components/Hero.jsx`       | Top of the page and the neofetch-style card                        |
| `src/components/Sections.jsx`   | About, work, projects, stack, education, contact                   |
| `src/components/Terminal.jsx`   | The <kbd>/</kbd> terminal and its commands                         |
| `src/styles.css`                | All styles, including the three themes (amber, green, paper)       |
| `public/`                       | Favicons, social image, `CNAME`, and the GitHub Pages 404 redirect |

## Deploy

`npm run build` writes the site to `build/`. The **Build and Deploy** GitHub Action (run it from the Actions tab) builds and publishes `build/` to the `gh-pages` branch, which GitHub Pages serves at https://qich3n.me. `public/CNAME` keeps the custom domain attached after each deploy.

## Credits

Earlier versions of this site were based on the open-source developerFolio template by Saad Pasta. The current site is a from-scratch rewrite.
