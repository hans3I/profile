export type Link = { label: string; href: string };

export type Picture = { src: string; width: number; height: number; alt: string };

/** Figures drawn from real results, in components/Figures.tsx. */
export type FigureName = "charging" | "headline" | "route" | "windows";

/** Results on one scale, drawn as dots on a line from `from` to `to`. */
export type Tests = { title: string; from: number; to: number; digits: number; unit?: string; rows: { name: string; value: number; best?: boolean }[]; note: string };

type Work = {
  id: string;
  title: string;
  about: string;
  learned: string;
  skills: string[];
  links?: Link[];
  /** How finished it is. The words before the first comma or colon stand on a crayon mark. */
  status: string;
  /** The result in a few words, shown next to the skills that led to it. */
  proof?: string;
};

export type Project = Work & {
  note: string;
  /** What the data or the tests showed. */
  insight?: string;
  /** One line worth reading twice, set large on the page. */
  quote?: string;
  /** More pictures, for a project told as a strip. */
  strip?: Picture[];
  /** The number the project is judged by. */
  score?: { value: string; label: string };
  /** A few comparable results on one scale. */
  tests?: Tests;
} & ({ picture: Picture; figure?: never } | { figure: FigureName; picture?: never });

/** The page navigation. Each id belongs to a section in app/page.tsx. */
export const SECTIONS = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "toolbox", label: "Toolbox" },
  { id: "contact", label: "Contact" },
];

/** One plain line under the title. */
export const INTRO = "Informatics student at Universitas Padjadjaran, working on machine learning, data and software.";

export const ABOUT = [
  "I study Informatics Engineering at Universitas Padjadjaran. I train models on images, text, sound and numbers that change over time, and I build the apps, games and tools around them.",
  "I have entered six data competitions. My best results so far are top 12 at IFEST UNPAD and top 13 at ISFEST, both in 2026. I have also led a team of four on a VR project and run academic and career programs for students.",
];

export const FEATURED: Project[] = [
  {
    id: "traffic",
    title: "Traffic Light AI",
    status: "Working prototype",
    picture: { src: "/projects/traffic-light-ai.webp", width: 1600, height: 918, alt: "The dashboard showing two roads, with boxes around each vehicle found and the counts below" },
    about: "A web simulation that counts vehicles in road photos and gives the busiest lane the green light first.",
    note: "YOLOv8, FastAPI, Next.js",
    insight: "Giving the busiest lane priority moved only a little more traffic than a fixed timer, and shared the green light less evenly.",
    learned: "How to take a trained model out of a notebook and put it behind an API that a dashboard can use.",
    skills: ["Object detection", "API design", "Dashboards"],
    links: [
      { label: "Code", href: "https://github.com/hans3I/traffic-density" },
    ],
  },
  {
    id: "headline",
    title: "Headline Check",
    status: "Finished, code is private",
    figure: "headline",
    about: "A language task: does the headline match the article beneath it? Scored an F1 of 0.921.",
    note: "Top 12, IFEST UNPAD 2026",
    proof: "F1 0.921, top 12",
    insight: "Most wrong headlines looked right. Usually a name or place had been swapped, so similar wording alone could not catch them.",
    quote: "Reading the data closely beat tuning.",
    learned: "One rule, at most one true headline per article, helped more than 216 combinations of model settings.",
    skills: ["Text classification", "Error analysis", "XGBoost", "Scikit-learn"],
  },
  {
    id: "forest",
    title: "Forest Guardian",
    status: "Finished course project",
    picture: { src: "/projects/forest-guardian.webp", width: 1024, height: 572, alt: "Storyboard sketch: the player chops down a sick tree in the forest" },
    strip: [
      { src: "/projects/forest-scan.webp", width: 1024, height: 575, alt: "Storyboard sketch: scanning a sick tree" },
      { src: "/projects/forest-replant.webp", width: 212, height: 236, alt: "Storyboard sketch: planting a new tree by hand" },
      { src: "/projects/forest-fire.webp", width: 1024, height: 574, alt: "Storyboard sketch: putting out a forest fire with a hose" },
    ],
    about: "A virtual forest to look after: scan for sick trees, replant, put out fires. I led the team of four, modelled early props, built a first live status display and kept the report current.",
    note: "Unity VR for Meta Quest, course project",
    learned: "Splitting work between 4 people, and designing for someone who looks around and moves instead of clicking.",
    skills: ["Team lead", "Unity", "C#", "3D props"],
    links: [{ label: "Code", href: "https://github.com/ikanhiusukamakanikan/ProjekIMK" }],
  },
];

export const DATA: Project[] = [
  {
    id: "ev",
    title: "EV Demand",
    status: "Finished, code is private",
    figure: "charging",
    about: "Forecasting how much charging electric vehicles will need.",
    note: "Top 13, ISFEST 2026",
    proof: "RMSE 0.068, top 13",
    score: { value: "0.068", label: "RMSE, lower is better" },
    tests: { title: "Error in my test and in the competition", from: 0.05, to: 0.09, digits: 3, rows: [
      { name: "One version, my own test", value: 0.059 },
      { name: "The same version, competition", value: 0.083 },
      { name: "Final entry, competition", value: 0.068, best: true },
    ], note: "RMSE, so further left is better." },
    insight: "A station’s own routine, by hour and by weekday or weekend, says the most about how busy it will be.",
    learned: "One version scored 0.059 in my own test and 0.083 in the competition, partly because answers had leaked into the training data. Now I only trust tests on days the model has never seen.",
    skills: ["Forecasting", "Feature design", "CatBoost", "LightGBM"],
  },
  {
    id: "birds",
    title: "Bird Calls",
    status: "Finished, code is private",
    picture: { src: "/projects/bird-calls.webp", width: 1437, height: 938, alt: "Spectrograms of six recordings from three kinds of bird" },
    about: "Telling birds apart by sound, and spotting calls that match none of the known ones.",
    note: "Top 32, NPC DSC 2026",
    proof: "F1 0.591, top 32",
    score: { value: "0.591", label: "F1, higher is better" },
    tests: { title: "One model, tested two ways", from: 0.88, to: 1, digits: 2, rows: [
      { name: "On random clips", value: 0.97 },
      { name: "On recordings it had never heard", value: 0.91, best: true },
    ], note: "The lower score is the honest one." },
    insight: "Tested on random clips, a model scored 0.97. Tested on recordings it had never heard, the same model scored 0.91.",
    learned: "About 4 in 10 test clips seemed to be species we had no examples of, many of them close relatives. The hard part was knowing when to answer “unknown”.",
    skills: ["Audio analysis", "Fair testing", "PyTorch", "Scikit-learn"],
  },
  {
    id: "delivery",
    title: "Last Mile",
    status: "Finished course project",
    figure: "route",
    about: "Plans a courier’s route through 13 stops two ways, quick or exact, and compares what each one costs. I wrote the quick method and the data loader.",
    note: "Python, team of 5",
    proof: "13 stops, 125 km at best",
    score: { value: "19 km", label: "shorter with the exact route" },
    tests: { title: "Length of the route", from: 0, to: 160, digits: 0, unit: " km", rows: [
      { name: "Exact", value: 125, best: true },
      { name: "Quick", value: 144 },
    ], note: "Shorter is better, but the exact route takes longer to find." },
    insight: "The exact route is 125 km and takes seconds to find. The quick one is 144 km and takes a fraction of a millisecond.",
    learned: "The shortest route is not always the cheapest. With the server costs we assumed, the quick method won even when fuel cost 4 times as much.",
    skills: ["Algorithm design", "Cost analysis", "Python", "Teamwork"],
    links: [{ label: "Code", href: "https://github.com/hans3I/UAS-Praktikum-Analgo" }],
  },
];

/** `kind` says what each thing is. Cards of a similar kind share a colour: games sky, apps mist, tools and data deep. */
export const BUILDING: (Work & { kind: string; card: "sky" | "mist" | "deep"; picture?: Picture; figure?: FigureName })[] = [
  {
    id: "fishing",
    kind: "Roblox game",
    card: "sky",
    title: "Fishing & Chilling",
    status: "In development, code is private",
    picture: { src: "/projects/fishing-chilling.webp", width: 1200, height: 694, alt: "A player fishing from a wooden pier below a red and white lighthouse" },
    about: "A calm Roblox fishing game with 5 zones, changing weather, quests and fish to collect.",
    learned: "Getting weather, quests and fish to work together in one world.",
    skills: ["Luau", "Game design", "World building"],
  },
  {
    id: "nfwm",
    kind: "Windows app, written in Rust",
    card: "deep",
    title: "nfwm",
    status: "In development: the tiling works, hotkeys are still to come",
    figure: "windows",
    about: "A tiling window manager for Windows: it arranges open windows so that none of them overlap by accident. It runs from a config file.",
    learned: "Talking directly to Windows, and handling the odd ways real app windows behave.",
    skills: ["Rust", "Windows API", "Systems programming"],
    links: [{ label: "Code", href: "https://github.com/hans3I/nfwm" }],
  },
  {
    id: "pangan",
    kind: "Web app",
    card: "mist",
    title: "PanganBantu",
    status: "Prototype, code is private",
    picture: { src: "/projects/pangan-bantu.webp", width: 1200, height: 750, alt: "The home screen with a three-day menu, its cost and the savings from food already in stock" },
    about: "Plans meals and a shopping list around a budget and what is already in the kitchen.",
    learned: "Turning a budget and a pantry into a plan that a computer can solve.",
    skills: ["React", "TypeScript", "FastAPI", "SQL", "Optimisation"],
  },
  {
    id: "nutrition",
    kind: "Web app",
    card: "mist",
    title: "Nutrition Calculator",
    status: "Finished, and live in the browser",
    picture: { src: "/projects/nutrition-calculator.webp", width: 1200, height: 697, alt: "Results screen with daily energy, protein, carbohydrate and fat" },
    about: "Team project. Works out daily energy needs and the nutrition in a meal, entirely in the browser.",
    learned: "Turning health formulas into a tool that needs no server.",
    skills: ["JavaScript", "HTML", "CSS"],
    links: [
      { label: "Try it", href: "https://nutrition-calculator-drab.vercel.app" },
      { label: "Code", href: "https://github.com/hans3I/nutrition-calculator" },
    ],
  },
  {
    id: "comments",
    kind: "Data dashboard",
    card: "deep",
    title: "Talking About AI",
    status: "Finished team project",
    picture: { src: "/projects/talking-about-ai.webp", width: 1200, height: 750, alt: "A dashboard chart of comments per month from 2023 to 2026" },
    about: "Team of 3. Measures how people in Indonesia feel about AI at work and in education, from online comments.",
    learned: "Comparing opinions fairly means matching dates and language first.",
    skills: ["Sentiment analysis", "Scikit-learn", "Dashboards"],
    links: [{ label: "Code", href: "https://github.com/hans3I/telematika-topik3" }],
  },
  {
    id: "pixelfish",
    kind: "Game bot",
    card: "sky",
    title: "PixelFish",
    status: "Prototype, code is private",
    picture: { src: "/projects/pixelfish.webp", width: 1600, height: 583, alt: "A captured frame of the fishing bar, above the two outlines the bot picks out of it" },
    about: "A bot that watches the screen, works out what is happening and decides its next move.",
    learned: "Picking shapes out of a moving screen fast enough to react to them.",
    skills: ["Python", "OpenCV", "Automation"],
  },
  {
    id: "detektif",
    kind: "Web app",
    card: "mist",
    title: "Detektif Kemasan",
    status: "Prototype for AIC 2026, code is private",
    about: "Reads customer complaints and ranks where in the supply chain the problem probably began.",
    learned: "Ranking likely causes without claiming proof.",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Docker"],
  },
];

export type Use = { where: string; kind: string; how: string; href?: string };

/** Skills by group. Each one lists where it was used, shown when it is picked. */
export const TOOLBOX: { title: string; skills: { name: string; used: Use[] }[] }[] = [
  {
    title: "AI & machine learning",
    skills: [
      { name: "PyTorch", used: [
        { where: "Bird Calls", kind: "Competition, NPC DSC 2026", how: "Small networks that listen to short windows of sound.", href: "#birds" },
        { where: "Face Spoofing Detection", kind: "Competition, Find IT 2026", how: "Several image models combined to spot fake faces." },
        { where: "Disaster Photos", kind: "Competition, Datavidia 11.0", how: "Compared aerial photos taken before and after a disaster." },
      ] },
      { name: "Scikit-learn", used: [
        { where: "Headline Check", kind: "Competition, IFEST UNPAD 2026", how: "Text features and a fast first model.", href: "#headline" },
        { where: "Bird Calls", kind: "Competition, NPC DSC 2026", how: "The classifier that names the bird.", href: "#birds" },
        { where: "Talking About AI", kind: "Project", how: "Checked how well the sentiment labels hold up.", href: "#comments" },
      ] },
      { name: "CatBoost", used: [
        { where: "EV Demand", kind: "Competition, ISFEST 2026", how: "Made up 70% of the final forecast.", href: "#ev" },
        { where: "Cinema Ticket Forecast", kind: "Competition, JOINTS UGM 2026", how: "Forecast ticket sales a few days ahead." },
      ] },
      { name: "XGBoost", used: [
        { where: "Headline Check", kind: "Competition, IFEST UNPAD 2026", how: "Compared each headline with its article.", href: "#headline" },
        { where: "Parcel Status", kind: "Competition, Datavidia 11.0", how: "Tested for sorting parcels by delivery outcome." },
      ] },
      { name: "YOLOv8", used: [
        { where: "Traffic Light AI", kind: "Project", how: "Finds and counts vehicles in road photos.", href: "#traffic" },
      ] },
      { name: "OpenCV", used: [
        { where: "Traffic Light AI", kind: "Project", how: "Prepares road photos and draws the boxes.", href: "#traffic" },
        { where: "PixelFish", kind: "Project", how: "Picks the fish and the bar out of the screen.", href: "#pixelfish" },
        { where: "Face Spoofing Detection", kind: "Competition, Find IT 2026", how: "Prepared face images for training." },
      ] },
    ],
  },
  {
    title: "Programming",
    skills: [
      { name: "Python", used: [
        { where: "EV Demand", kind: "Competition, ISFEST 2026", how: "Every step, from raw data to forecast.", href: "#ev" },
        { where: "Last Mile", kind: "Course project", how: "Wrote the quick route method and the data loader.", href: "#delivery" },
        { where: "Traffic Light AI", kind: "Project", how: "The model and the service around it.", href: "#traffic" },
      ] },
      { name: "Rust", used: [
        { where: "nfwm", kind: "Project", how: "The whole window manager.", href: "#nfwm" },
      ] },
      { name: "TypeScript", used: [
        { where: "Traffic Light AI", kind: "Project", how: "The dashboard.", href: "#traffic" },
        { where: "PanganBantu", kind: "Project", how: "The meal planner’s screens.", href: "#pangan" },
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "The dashboard and the complaint analysis.", href: "#detektif" },
      ] },
      { name: "JavaScript", used: [
        { where: "Nutrition Calculator", kind: "Project", how: "All the calculations, right in the browser.", href: "#nutrition" },
        { where: "This Portfolio", kind: "Project", how: "The menu and the skill picker on this page.", href: "https://github.com/hans3I/profile" },
      ] },
      { name: "C#", used: [
        { where: "Forest Guardian", kind: "Course project", how: "Unity scripts, including a first live status display.", href: "#forest" },
      ] },
      { name: "SQL", used: [
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "Tables and views for reviews and products.", href: "#detektif" },
        { where: "PanganBantu", kind: "Project", how: "Storing recipes, pantries and plans.", href: "#pangan" },
        { where: "Restaurant Back Office", kind: "Practice project", how: "Sales, menu and stock tables." },
      ] },
    ],
  },
  {
    title: "Development",
    skills: [
      { name: "Next.js", used: [
        { where: "Traffic Light AI", kind: "Project", how: "The traffic dashboard.", href: "#traffic" },
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "The full web app.", href: "#detektif" },
        { where: "This Portfolio", kind: "Project", how: "The page you are reading.", href: "https://github.com/hans3I/profile" },
      ] },
      { name: "React", used: [
        { where: "PanganBantu", kind: "Project", how: "The meal planner’s interface.", href: "#pangan" },
        { where: "Traffic Light AI", kind: "Project", how: "Live lane cards and controls.", href: "#traffic" },
      ] },
      { name: "FastAPI", used: [
        { where: "Traffic Light AI", kind: "Project", how: "7 routes that run the simulation.", href: "#traffic" },
        { where: "PanganBantu", kind: "Project", how: "Accounts, pantry and meal plans.", href: "#pangan" },
      ] },
      { name: "Docker", used: [
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "Runs the app the same way on any computer.", href: "#detektif" },
      ] },
      { name: "Linux", used: [
        { where: "Linux Desktops", kind: "Experience", how: "Building and sharing my own desktop setups since 2022.", href: "https://github.com/hans3I/dots" },
      ] },
      { name: "PostgreSQL", used: [
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "Reviews, products and sign-in, hosted on Supabase.", href: "#detektif" },
        { where: "Restaurant Back Office", kind: "Practice project", how: "Sales reports and stock movements." },
      ] },
    ],
  },
];

/** One page about a role. Put photos in public/roles and list them in `photos` (up to three, the first one large);
    until then an animated drawing takes their place. */
export type Role = {
  badge: string; color: "red" | "orange" | "yellow" | "green" | "blue" | "purple"; kind: string; title: string;
  did: string[]; learned?: string; scene: string; photos?: Picture[];
};

type Entry = { when: string; where: string; what: string; more?: string[]; role?: Role };

/** Studies, student leadership and work, kept apart. */
export const TIMELINE: { title: string; color: string; entries: Entry[] }[] = [
  { title: "Education", color: "blue", entries: [
  { when: "2021 to 2024", where: "SMAK 4 Penabur Jakarta", what: "Science track", more: [
    "Informatics & Technology Science Club: C++, algorithms, data visualisation, web programming, microcontrollers and sensors",
    // The word joiner keeps OSN-K on one line.
    "Trained for contests, from the PENABUR selection to the OSN-\u2060K Informatics stage",
  ] },
  { when: "2024 to now", where: "Universitas Padjadjaran", what: "Bachelor’s in Informatics Engineering, GPA 3.59/4.00" },
  ] },
  { title: "Leadership", color: "green", entries: [
  { when: "May 2025 to January 2026", where: "BEM Kema FMIPA", what: "In charge of academic and career development programs for students", role: {
    badge: "BEM", color: "orange", kind: "Student organisation", scene: "planner",
    photos: [
      { src: "/roles/bem-1.webp", width: 771, height: 785, alt: "Four BEM Kema FMIPA members in their association jackets, one standing behind the other three" },
      { src: "/roles/bem-2.webp", width: 771, height: 785, alt: "A larger group of BEM Kema FMIPA members posing together in a studio" },
    ],
    title: "Person in charge, academic and career development",
    did: [
      "Coordinated academic and career development programs for students",
      "Managed how the programs were carried out",
      "Managed the team behind them",
    ],
  } },
  { when: "October to December 2025", where: "AKAR 2025", what: "Liaison officer and mentor to participants", role: {
    badge: "AKAR", color: "green", kind: "Event", scene: "mentor",
    photos: [
      { src: "/roles/akar-1.webp", width: 1200, height: 900, alt: "The AKAR 2025 team pointing ahead in front of a screen that reads Seminar Akselerasi Karir" },
      { src: "/roles/akar-2.webp", width: 1000, height: 704, alt: "The same team with their arms around each other" },
      { src: "/roles/akar-3.webp", width: 700, height: 493, alt: "An online AKAR 2025 mentoring session with three people" },
    ],
    title: "Liaison officer and mentor",
    did: [
      "Supported the coordination of participants",
      "Helped keep communication with participants going",
      "Supported the mentoring activities",
    ],
  } },
  { when: "February to December 2026", where: "HIMATIF", what: "Scientific affairs staff in the informatics student association", role: {
    badge: "HIMA", color: "blue", kind: "Student organisation", scene: "lab",
    photos: [
      { src: "/roles/himatif-1.webp", width: 1200, height: 900, alt: "Eight HIMATIF members around a cafe table with a box of doughnuts" },
      { src: "/roles/himatif-2.webp", width: 1126, height: 845, alt: "Nine HIMATIF members around a wooden table in the evening" },
    ],
    title: "Scientific affairs staff",
    did: ["Contributed to scientific and academic initiatives within HIMATIF, the informatics student association at Universitas Padjadjaran"],
  } },
  ] },
  { title: "Experience", color: "orange", entries: [
  { when: "November to December 2026", where: "Yayasan Wiyata Bakti Cendekia", what: "Requirements and UX intern on a digital clinic, in a team of 15 students", role: {
    badge: "WBC", color: "purple", kind: "Internship", scene: "clinic",
    photos: [
      { src: "/roles/yayasan-1.webp", width: 1040, height: 780, alt: "The internship group standing and kneeling together in an office" },
      { src: "/roles/yayasan-2.webp", width: 1000, height: 704, alt: "The team around a meeting table full of laptops" },
      { src: "/roles/yayasan-3.webp", width: 1000, height: 704, alt: "A selfie of the team at work, with notes on the whiteboard behind them" },
    ],
    title: "Requirements and UX intern, digital clinic project",
    did: [
      "Worked on requirements and UX in the web admin squad of a telemedicine service, which has separate apps for patients and health workers",
      "As a team of 15 students, we turned the foundation’s needs into requirements, prototypes and a database design, then coded and tested the first phase",
    ],
    learned: "Settle the first phase early, and check the prototype against the database before coding. That is how gaps such as missing payment statuses show up in time.",
  } },
  ] },
];

export const EMAIL = "hanselstevb6@gmail.com";
export const SOCIALS: Link[] = [
  { label: "CV", href: "/Hansel_Stevan_Boike_CV.pdf" },
  { label: "GitHub", href: "https://github.com/hans3I" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hansel-stevan-boike-b6751b459" },
  { label: "Instagram", href: "https://www.instagram.com/hanselstevb/" },
];

/** Every project by its id, so the toolbox can point at its result. */
export const PROJECTS: Record<string, Work> = Object.fromEntries([...FEATURED, ...DATA, ...BUILDING].map((p) => [p.id, p]));
