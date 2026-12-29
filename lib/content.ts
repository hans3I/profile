export type Link = { label: string; href: string };

export type Picture = { src: string; width: number; height: number; alt: string };

export type Project = {
  title: string;
  color: "mist" | "sky";
  about: string;
  note: string;
  picture: Picture;
  links?: Link[];
};

export const PROJECTS: Project[] = [
  {
    title: "Traffic Light AI",
    picture: { src: "/projects/traffic-light-ai.webp", width: 1600, height: 918, alt: "The dashboard showing two roads, with boxes around each vehicle found and the counts below" },
    color: "mist",
    about: "A web simulation that counts vehicles in road photos and gives the busiest lane the green light first.",
    note: "YOLOv8, FastAPI, Next.js",
    links: [
      { label: "Try it", href: "https://traffic-density.vercel.app" },
      { label: "Code", href: "https://github.com/hans3I/traffic-density" },
    ],
  },
  {
    title: "Headline check",
    picture: { src: "/projects/headline-check.webp", width: 1600, height: 939, alt: "Chart from the report: matching headlines share slightly more wording with their article than mismatched ones" },
    color: "sky",
    about: "A language task: does the headline match the article beneath it? Scored an F1 of 0.921.",
    note: "Top 12, IFEST UNPAD 2026",
  },
  {
    title: "Forest Guardian",
    picture: { src: "/projects/forest-guardian.webp", width: 1024, height: 572, alt: "Storyboard sketch: the player chops down a sick tree in the forest" },
    color: "mist",
    about: "A virtual forest to look after: scan for sick trees, replant, put out fires. I led the team of four, modelled early props, built a first live status display and kept the report current.",
    note: "Unity VR for Meta Quest, course project",
    links: [{ label: "Code", href: "https://github.com/ikanhiusukamakanikan/ProjekIMK" }],
  },
  {
    title: "EV demand",
    picture: { src: "/projects/ev-demand.webp", width: 1600, height: 920, alt: "Chart of average charging use by hour, highest around midday and early evening" },
    color: "sky",
    about: "Forecasting how much charging electric vehicles will need. Scored an RMSE of 0.068.",
    note: "Top 13, ISFEST 2026",
  },
  {
    title: "Bird calls",
    picture: { src: "/projects/bird-calls.webp", width: 1437, height: 938, alt: "Spectrograms of six recordings from three kinds of bird" },
    color: "mist",
    about: "Telling birds apart by sound, and spotting calls that match none of the known ones. Scored an F1 of 0.591.",
    note: "Top 32, NPC DSC 2026",
  },
  {
    title: "Last mile",
    picture: { src: "/projects/last-mile.webp", width: 1600, height: 971, alt: "Chart comparing costs: the quick method is far cheaper than the exact one in both fuel price scenarios" },
    color: "sky",
    about: "Plans a courier’s route to 13 customers two ways, quick or exact, and compares what each one costs. I wrote the quick method and the data loader.",
    note: "Python, team of five",
    links: [{ label: "Code", href: "https://github.com/hans3I/UAS-Praktikum-Analgo" }],
  },
  {
    title: "PixelFish",
    picture: { src: "/projects/pixelfish.webp", width: 1600, height: 583, alt: "A captured frame of the fishing bar, above the two outlines the bot picks out of it" },
    color: "mist",
    about: "A bot that watches the screen, works out what is happening and decides its next move.",
    note: "Python, OpenCV",
  },
];

export const MORE: { title: string; about: string; picture?: Picture; links?: Link[] }[] = [
  {
    title: "Fishing & Chilling",
    picture: { src: "/projects/fishing-chilling.webp", width: 1200, height: 694, alt: "A player fishing from a wooden pier below a red and white lighthouse" },
    about: "In development. A calm Roblox fishing game with five zones, changing weather, quests and fish to collect.",
  },
  {
    title: "PanganBantu",
    picture: { src: "/projects/pangan-bantu.webp", width: 1200, height: 750, alt: "The home screen with a three-day menu, its cost and the savings from food already in stock" },
    about: "Prototype. Plans meals and a shopping list around a budget and what is already in the kitchen.",
  },
  {
    title: "Talking about AI",
    picture: { src: "/projects/talking-about-ai.webp", width: 1200, height: 750, alt: "A dashboard chart of comments per month from 2023 to 2026" },
    about: "Team of three. Measures how people in Indonesia feel about AI at work and in education, from online comments.",
    links: [{ label: "Code", href: "https://github.com/hans3I/telematika-topik3" }],
  },
  {
    title: "Nutrition calculator",
    picture: { src: "/projects/nutrition-calculator.webp", width: 1200, height: 697, alt: "Results screen with daily energy, protein, carbohydrate and fat" },
    about: "Team project. Works out daily energy needs and the nutrition in a meal, entirely in the browser.",
    links: [
      { label: "Try it", href: "https://nutrition-calculator-drab.vercel.app" },
      { label: "Code", href: "https://github.com/hans3I/nutrition-calculator" },
    ],
  },
  {
    title: "nfwm",
    about: "In development. A tiling window manager for Windows, written in Rust and run from a config file.",
    links: [{ label: "Code", href: "https://github.com/hans3I/nfwm" }],
  },
  {
    title: "Detektif Kemasan",
    about: "Prototype for AIC 2026. Reads customer complaints and ranks where in the supply chain the problem probably began.",
  },
];

export const SKILLS_WIDE = [
  "Python, SQL, TypeScript, JavaScript",
  "Next.js, React, FastAPI, Rust, C#",
  "Pandas, NumPy, Scikit-learn",
  "PyTorch, CatBoost, LightGBM, XGBoost",
  "OpenCV, YOLOv8, Docker, Linux",
  "MySQL, PostgreSQL, Git",
];

/** The same skills, broken into shorter lines for phones. */
export const SKILLS_TALL = [
  "Python, SQL", "TypeScript", "JavaScript, C#", "Next.js, React", "FastAPI, Rust",
  "Pandas, NumPy", "Scikit-learn", "PyTorch, XGBoost", "CatBoost, LightGBM",
  "OpenCV, YOLOv8", "Docker, Linux", "MySQL, PostgreSQL", "Git",
];

export const TIMELINE = [
  { when: "2021 to 2024", where: "SMAK 4 Penabur Jakarta", what: "Science track" },
  { when: "2024 to now", where: "Universitas Padjadjaran", what: "Bachelor’s in Informatics Engineering" },
  { when: "May 2025 to January 2026", where: "BEM Kema FMIPA", what: "In charge of academic and career development programs for students" },
  { when: "October to December 2025", where: "AKAR 2025", what: "Liaison officer and mentor to participants" },
  { when: "February 2026 to now", where: "HIMATIF", what: "Scientific affairs staff in the informatics student association" },
];

export const EMAIL = "hanselstevb6@gmail.com";
export const SOCIALS: Link[] = [
  { label: "GitHub", href: "https://github.com/hans3I" },
  { label: "Instagram", href: "https://www.instagram.com/hanselstevb/" },
];
