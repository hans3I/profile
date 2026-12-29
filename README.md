# Hansel Stevan Boike: portfolio

One continuous page where the headline, projects, skills and contact link all grow out of the same moving waves.

Built with Next.js 16, React 19 and TypeScript. The waves and project drawings are plain SVG, with no animation library. The typeface is [Anybody](https://fonts.google.com/specimen/Anybody).

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Change the content

Projects, skills, studies, roles and contact links are in `lib/content.ts`.

- `PROJECTS` are the large ones. Each names a drawing from `lib/flow.js`, or set `image` to a picture in `public/` to use that instead.
- `MORE` is the shorter list of prototypes and work in development.
- `SKILLS_WIDE` and `SKILLS_TALL` hold the same skills, broken into lines for wide screens and phones.

The headline is in `app/page.tsx` (for screen readers) and at the top of `lib/flow.js` (the drawn letters). Change both.

## Files

```
app/page.tsx          The page's text and structure
app/globals.css       Colours, type and layout
lib/content.ts        Everything that changes over time
lib/flow.js           Draws the waves, letters and project pictures
components/Flow.tsx   Starts and stops the drawing in the browser
```
