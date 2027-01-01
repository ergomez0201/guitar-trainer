# guitar-trainer

A practice companion for guitarists. For now it lets you browse the built-in chord Shapes: each has a diagram, its notes and a short explanation of how its Chord is built. It can be installed on an Android home screen.

The project's terms are in [GLOSSARY.md](GLOSSARY.md) and its decisions in [docs/adr/](docs/adr/).

## Commands

Needs a current Node.js. Run `npm install` first.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs the unit and interface tests |
| `npm run typecheck` | Checks types |
| `npm run lint` | Lints, and fails on warnings |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves `dist/` locally |
| `npm run test:e2e` | Builds, then checks the build in Firefox: direct URLs, page widths, touch targets, and what installing needs |
| `npm run icons` | Redraws the PNG icons from `public/icons/icon.svg` |

The last two need a browser, downloaded once with `npx playwright install firefox`.

## Hosting on Cloudflare Pages

Set the build command to `npm run build` and the output directory to `dist`. Direct links to a Shape work because Pages serves `index.html` for unknown paths as long as the site has no `404.html`, so don't add one.

## Where things are

- `src/music/`: Chords, Shapes, and the notes and explanations worked out from them
- `src/ui/`: pages and the chord diagram
- `public/`: manifest, icons and service worker
- `e2e/`: browser tests against the production build

To add a built-in Shape, add it to `builtInShapes` in `src/music/shapes.ts` and its id to the list in `shapes.test.ts`. Never change a published id, because saved data will refer to it.
