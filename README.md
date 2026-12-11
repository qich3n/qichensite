# qich3n.me

Personal site of **Qi Chen**: software engineer, full-stack by trade, AI engineering by training.

The site "boots" like an old terminal: the loading screen runs through my history, then the screen switches off like a CRT and reveals the page. Press <kbd>/</kbd> anywhere to open a working terminal (`help`, `projects`, `cd work`, `theme green`, `sudo hire qi`, …).

## The arcade

There's more to do here than read:

- **Four games** in `~/arcade`: Snake (eat the letters of `qich3n` in order), Breakout (smash a wall built from my handle), Type racer (30 seconds of real shell commands), and Bug hunt (bugs crawl over the actual page). High scores are saved in your browser.
- **18 trophies** for finding things: the terminal, hidden files (`ls -a`), the Konami code, a bug that sometimes escapes across the screen, a screensaver that kicks in when you leave the page alone, and more. Unlock them all for a secret theme.
- **Small touches:** pick an accent color in the neofetch card, hover my name, try `neofetch`, `fortune`, `cowsay` or `matrix` in the terminal, and turn on retro sound in the footer (off by default).

Motion-heavy effects respect `prefers-reduced-motion`.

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
| `src/components/Sections.jsx`   | About, work, projects, stack, education, arcade, contact           |
| `src/components/Terminal.jsx`   | The <kbd>/</kbd> terminal and its commands                         |
| `src/arcade/`                   | Games, trophies, high scores, sound, bug hunt, digital rain        |
| `src/styles.css`                | All styles, including the themes (amber, green, paper + 2 secret)  |
| `public/`                       | Favicons, social image, `CNAME`, and the GitHub Pages 404 redirect |

## Deploy

`npm run build` writes the site to `build/`. The **Build and Deploy** GitHub Action (run it from the Actions tab) builds and publishes `build/` to the `gh-pages` branch, which GitHub Pages serves at https://qich3n.me. `public/CNAME` keeps the custom domain attached after each deploy.

## Credits

Earlier versions of this site were based on the open-source developerFolio template by Saad Pasta. The current site is a from-scratch rewrite.
