export type Link = { label: string; href: string };

export type Project = {
  title: string;
  color: "pink" | "marigold";
  /** Name of the drawing in lib/flow.js. */
  art: "traffic" | "headlines" | "forest" | "demand" | "birds" | "route" | "fish";
  about: string;
  note: string;
  links?: Link[];
  /** Path to a real picture, used instead of the drawing. */
  image?: string;
  /** Lets the artwork fade into the page's own blue. */
  melts?: boolean;
};

export const PROJECTS: Project[] = [
  {
    title: "Traffic Light AI",
    color: "pink",
    art: "traffic",
    about: "A web simulation that counts vehicles in road photos and gives the busiest lane the green light first.",
    note: "YOLOv8, FastAPI, Next.js",
    links: [
      { label: "Try it", href: "https://traffic-density.vercel.app" },
      { label: "Code", href: "https://github.com/hans3I/traffic-density" },
    ],
  },
  {
    title: "Headline check",
    color: "marigold",
    art: "headlines",
    about: "A language task: does the headline match the article beneath it? Scored an F1 of 0.921.",
    note: "Top 12, IFEST UNPAD 2026",
  },
  {
    title: "Forest Guardian",
    color: "pink",
    art: "forest",
    about: "A virtual forest to look after: scan for sick trees, replant, put out fires. I led the team of four, modelled early props, built a first live status display and kept the report current.",
    note: "Unity VR for Meta Quest, course project",
    links: [{ label: "Code", href: "https://github.com/ikanhiusukamakanikan/ProjekIMK" }],
  },
  {
    title: "EV demand",
    color: "marigold",
    art: "demand",
    about: "Forecasting how much charging electric vehicles will need. Scored an RMSE of 0.068.",
    note: "Top 13, ISFEST 2026",
  },
  {
    title: "Bird calls",
    color: "pink",
    art: "birds",
    about: "Telling birds apart by sound, and spotting calls that match none of the known ones. Scored an F1 of 0.591.",
    note: "Top 32, NPC DSC 2026",
  },
  {
    title: "Last mile",
    color: "marigold",
    art: "route",
    about: "Plans a courier’s route to 13 customers two ways, quick or exact, and compares what each one costs. I wrote the quick method and the data loader.",
    note: "Python, team of five",
    links: [{ label: "Code", href: "https://github.com/hans3I/UAS-Praktikum-Analgo" }],
  },
  {
    title: "PixelFish",
    color: "pink",
    art: "fish",
    melts: true,
    about: "A bot that watches the screen, works out what is happening and decides its next move.",
    note: "Python, OpenCV",
  },
];

export const MORE: { title: string; about: string; links?: Link[] }[] = [
  {
    title: "Fishing & Chilling",
    about: "In development. A calm Roblox fishing game with five zones, changing weather, quests and fish to collect.",
  },
  {
    title: "nfwm",
    about: "In development. A tiling window manager for Windows, written in Rust and run from a config file.",
    links: [{ label: "Code", href: "https://github.com/hans3I/nfwm" }],
  },
  {
    title: "PanganBantu",
    about: "Prototype. Plans meals and a shopping list around a budget and what is already in the kitchen.",
  },
  {
    title: "Detektif Kemasan",
    about: "Prototype for AIC 2026. Reads customer complaints and ranks where in the supply chain the problem probably began.",
  },
  {
    title: "Talking about AI",
    about: "Team of three. Measures how people in Indonesia feel about AI at work and in education, from online comments.",
    links: [{ label: "Code", href: "https://github.com/hans3I/telematika-topik3" }],
  },
  {
    title: "Nutrition calculator",
    about: "Team project. Works out daily energy needs and the nutrition in a meal, entirely in the browser.",
    links: [
      { label: "Try it", href: "https://nutrition-calculator-drab.vercel.app" },
      { label: "Code", href: "https://github.com/hans3I/nutrition-calculator" },
    ],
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
