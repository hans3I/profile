# Hansel Stevan Boike: portfolio

One quiet page: an introduction, projects, studies, skills and contact links. What each project taught me opens on request.

Three results are drawn from their real data as small SVG figures, without a chart library: charging by hour (it marks the hour where you are), how alike true and false headlines look, and the two delivery routes.

Built with Next.js 16, React 19 and TypeScript. Headings are set in [Anybody](https://fonts.google.com/specimen/Anybody), text in [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next).

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Change the content

Projects, skills, studies, roles and contact links are in `lib/content.ts`.

- `FEATURED`, `DATA` and `BUILDING` are the three project groups. The first two need either a `picture` from `public/projects/`, with its size and a short description, or a `figure` from `components/Figures.tsx`; in `BUILDING` a picture is optional.
- Each project says what was `learned` and which `skills` it used. `insight` is what the data or tests showed.
- `TOOLBOX` lists the skills, and where each one was used. Links such as `#ev` jump to a project's `id`.

The headline and introduction are in `app/page.tsx`. The card layout in "Things I'm building" follows the order of `BUILDING`: first and fifth are wide, and the last two need no picture.

## Files

```
app/page.tsx             The page's text and structure
app/globals.css          Colours, type and layout
lib/content.ts           Everything that changes over time
components/Figures.tsx   The figures drawn from real results, with their data
components/Ending.tsx    The email button and the Jakarta clock
components/Nav.tsx       The menu, which marks the section being read
components/Toolbox.tsx   The skill picker
```
