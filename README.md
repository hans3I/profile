# Hansel Stevan Boike — Portfolio

Personal portfolio built with Next.js, showcasing projects, skills, and experience.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org)
- **UI**: [React 19](https://react.dev) + [Tailwind CSS 3](https://tailwindcss.com)
- **Language**: [TypeScript](https://www.typescriptlang.org)
- **Fonts**: Plus Jakarta Sans, Inter, Material Symbols Outlined (Google Fonts)

## Features

- **Animated gradient background(WIP)** — Two CSS keyframe layers drifting continuously
- **GitHub projects integration** — Fetches repos via GitHub API with OpenGraph previews, language colors, and topic pills
- **Paginated project grid** — Top 3 starred + 7 most recently updated repos, 5 per page
- **Scroll-reveal animations** — IntersectionObserver-driven reveal on scroll
- **Marquee skill pills** — auto-scrolling tags for web dev, languages, and tools
- **Fullscreen CTA(WIP)** — Hero call-to-action expands to fill the viewport on scroll
- **Material Design 3** — Custom color tokens and elevation surfaces 
- **Responsive** — Mobile-first layout with glassmorphism cards

## Getting Started

```bash
git clone https://github.com/hans3I/profile.git
cd profile
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable       | Required | Description                                      |
| -------------- | -------- | ------------------------------------------------ |
| `GITHUB_TOKEN` | No       | GitHub personal access token (avoids API rate limits) |

Without a token, the GitHub API allows 60 unauthenticated requests/hour.

## Project Structure

```
app/
  globals.css          # Tailwind directives, keyframes, custom classes
  layout.tsx            # Root layout with animated background
  page.tsx              # Home page composing all sections
components/
  WebGLBackground.tsx   # Gradient background animation (CSS keyframes)
  Navbar.tsx            # Sticky navigation bar
  Hero.tsx              # Hero section with profile and CV download
  About.tsx             # About section with skill marquees
  Projects.tsx          # GitHub repo cards with pagination
  Experience.tsx        # Academic and organizational experience
  CTA.tsx               # Fullscreen call-to-action
lib/
  github.ts             # GitHub API client, README stripper, repo selection
tailwind.config.ts      # Material Design 3 color tokens, typography scale
```
