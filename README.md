# Hansel Stevan Boike: portfolio

A living sketchbook, built from a hand-drawn sketch: an introduction, studies, projects, skills and contact links. Four stick figures live on the first wave; three hop down to the next section as you scroll, and one slides down the timeline to show how far you have read. What each project taught me opens on request.

Three results are drawn from their real data as small SVG figures, without a chart library: charging by hour (it marks the hour where you are), how alike true and false headlines look, and the two delivery routes.

Built with Next.js 16, React 19 and TypeScript. Headings are set in [Caveat Brush](https://fonts.google.com/specimen/Caveat+Brush), text in [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next).

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Change the content

Projects, skills, studies, roles and contact links are in `lib/content.ts`.

- `FEATURED`, `DATA` and `BUILDING` are the three project groups. `FEATURED` holds the four on the page, each with its own layout in `app/globals.css`; the others open with "More works". The first two need either a `picture` from `public/projects/`, with its size and a short description, or a `figure` from `components/Figures.tsx`; in `BUILDING` a picture is optional.
- Each project says what was `learned` and which `skills` it used. `insight` is what the data or tests showed, and a `quote` is set large next to the chart.
- `TOOLBOX` lists the skills, and where each one was used. Links such as `#ev` jump to a project's `id`.

The introduction is `ABOUT`, also in `lib/content.ts`; the headline is in `app/page.tsx`. `TIMELINE` runs from oldest to newest. The card layout in "Things I'm building" follows the order of `BUILDING`: the first, fifth and last are wide, and the last needs no picture.

## Files

```
app/page.tsx             The page's text and structure
app/globals.css          Colours, type and layout
lib/content.ts           Everything that changes over time
components/Scene.tsx     One moving drawing; lib/scenes.js holds all fourteen
lib/stick.js, lib/pen.js How the figures stand and move, and the pencil and crayons
lib/doodles.ts           Icons from Oreo Doodle Icons (MIT, licence inside)
scripts/draw-art.py      Draws the crayon, pencil and watercolour textures in public/art
components/Role.tsx      The page about a role that opens from the timeline
components/Plane.tsx     The airplane and its four flights
lib/sky.js               Where the airplane is, so the stick figures can watch it
components/Scrawl.tsx    Lettering in which no two letters sit the same way
components/Figures.tsx   The figures drawn from real results, with their data
components/Ending.tsx    The email button and the Jakarta clock
components/Crew.tsx      The stick figures; lib/crew.js moves them
components/Portrait.tsx  The picture on a rope; lib/swing.js does the physics
components/MoreWorks.tsx The button and the popup page with the other projects
components/Nav.tsx       The menu, which marks the section being read
components/Toolbox.tsx   The skill picker
```
