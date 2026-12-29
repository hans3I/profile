export type Link = { label: string; href: string };

export type Picture = { src: string; width: number; height: number; alt: string };

type Work = {
  id: string;
  title: string;
  about: string;
  learned: string;
  skills: string[];
  links?: Link[];
};

export type Project = Work & {
  color: "mist" | "sky";
  note: string;
  /** What the data or the tests showed. */
  insight?: string;
  picture: Picture;
};

/** The page navigation. Each id belongs to a section in app/page.tsx. */
export const SECTIONS = [
  { id: "featured", label: "Featured" },
  { id: "data", label: "Data" },
  { id: "building", label: "Building" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export const FEATURED: Project[] = [
  {
    id: "traffic",
    title: "Traffic Light AI",
    picture: { src: "/projects/traffic-light-ai.webp", width: 1600, height: 918, alt: "The dashboard showing two roads, with boxes around each vehicle found and the counts below" },
    color: "mist",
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
    title: "Headline check",
    picture: { src: "/projects/headline-check.webp", width: 1600, height: 939, alt: "Chart from the report: matching headlines share slightly more wording with their article than mismatched ones" },
    color: "sky",
    about: "A language task: does the headline match the article beneath it? Scored an F1 of 0.921.",
    note: "Top 12, IFEST UNPAD 2026",
    insight: "Most wrong headlines looked right. A single name or place had been swapped, so similar wording alone could not catch them.",
    learned: "Reading the data closely beat tuning. One rule, at most one true headline per article, helped more than 216 combinations of model settings.",
    skills: ["Text classification", "Error analysis", "XGBoost", "Scikit-learn"],
  },
  {
    id: "forest",
    title: "Forest Guardian",
    picture: { src: "/projects/forest-guardian.webp", width: 1024, height: 572, alt: "Storyboard sketch: the player chops down a sick tree in the forest" },
    color: "mist",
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
    title: "EV demand",
    picture: { src: "/projects/ev-demand.webp", width: 1600, height: 920, alt: "Chart of average charging use by hour, highest around midday and early evening" },
    color: "sky",
    about: "Forecasting how much charging electric vehicles will need. Scored an RMSE of 0.068.",
    note: "Top 13, ISFEST 2026",
    insight: "A station’s own routine, by hour and by weekday or weekend, says the most about how busy it will be.",
    learned: "One version scored 0.059 in my own test and 0.083 in the competition, partly because answers had leaked into the training data. Now I only trust tests on days the model has never seen.",
    skills: ["Forecasting", "Feature design", "CatBoost", "LightGBM"],
  },
  {
    id: "birds",
    title: "Bird calls",
    picture: { src: "/projects/bird-calls.webp", width: 1437, height: 938, alt: "Spectrograms of six recordings from three kinds of bird" },
    color: "mist",
    about: "Telling birds apart by sound, and spotting calls that match none of the known ones. Scored an F1 of 0.591.",
    note: "Top 32, NPC DSC 2026",
    insight: "Tested on random clips, a model scored 0.97. Tested on recordings it had never heard, the same model scored 0.91.",
    learned: "About 4 in 10 test clips seemed to be species we had no examples of, many of them close relatives. The hard part was knowing when to answer “unknown”.",
    skills: ["Audio analysis", "Fair testing", "PyTorch", "Scikit-learn"],
  },
  {
    id: "delivery",
    title: "Last mile",
    picture: { src: "/projects/last-mile.webp", width: 1600, height: 971, alt: "Chart comparing costs: the quick method is far cheaper than the exact one in both fuel price scenarios" },
    color: "sky",
    about: "Plans a courier’s route to 13 customers two ways, quick or exact, and compares what each one costs. I wrote the quick method and the data loader.",
    note: "Python, team of 5",
    insight: "The exact route is 125 km and takes seconds to find. The quick one is 144 km and takes a fraction of a millisecond.",
    learned: "The shortest route is not always the cheapest. With the server costs we assumed, the quick method won even when fuel cost 4 times as much.",
    skills: ["Algorithm design", "Cost analysis", "Python", "Teamwork"],
    links: [{ label: "Code", href: "https://github.com/hans3I/UAS-Praktikum-Analgo" }],
  },
];

/** `kind` says what each thing is. Cards of a similar kind share a colour: games sky, apps mist, tools and data deep. */
export const BUILDING: (Work & { kind: string; card: "sky" | "mist" | "deep"; picture?: Picture })[] = [
  {
    id: "fishing",
    kind: "Roblox game",
    card: "sky",
    title: "Fishing & Chilling",
    picture: { src: "/projects/fishing-chilling.webp", width: 1200, height: 694, alt: "A player fishing from a wooden pier below a red and white lighthouse" },
    about: "In development. A calm Roblox fishing game with 5 zones, changing weather, quests and fish to collect.",
    learned: "Getting weather, quests and fish to work together in one world.",
    skills: ["Luau", "Game design", "World building"],
  },
  {
    id: "nfwm",
    kind: "Windows tool",
    card: "deep",
    title: "nfwm",
    about: "In development. A tiling window manager for Windows, written in Rust and run from a config file.",
    learned: "Talking directly to Windows, and handling the odd ways real app windows behave.",
    skills: ["Rust", "Windows API", "Systems programming"],
    links: [{ label: "Code", href: "https://github.com/hans3I/nfwm" }],
  },
  {
    id: "pangan",
    kind: "Web app",
    card: "mist",
    title: "PanganBantu",
    picture: { src: "/projects/pangan-bantu.webp", width: 1200, height: 750, alt: "The home screen with a three-day menu, its cost and the savings from food already in stock" },
    about: "Prototype. Plans meals and a shopping list around a budget and what is already in the kitchen.",
    learned: "Turning a budget and a pantry into a plan that a computer can solve.",
    skills: ["React", "TypeScript", "FastAPI", "SQL", "Optimisation"],
  },
  {
    id: "detektif",
    kind: "Web app",
    card: "mist",
    title: "Detektif Kemasan",
    about: "Prototype for AIC 2026. Reads customer complaints and ranks where in the supply chain the problem probably began.",
    learned: "Ranking likely causes without claiming proof.",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Docker"],
  },
  {
    id: "nutrition",
    kind: "Web app",
    card: "mist",
    title: "Nutrition calculator",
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
    id: "pixelfish",
    kind: "Game bot",
    card: "sky",
    title: "PixelFish",
    picture: { src: "/projects/pixelfish.webp", width: 1600, height: 583, alt: "A captured frame of the fishing bar, above the two outlines the bot picks out of it" },
    about: "A bot that watches the screen, works out what is happening and decides its next move.",
    learned: "Picking shapes out of a moving screen fast enough to react to them.",
    skills: ["Python", "OpenCV", "Automation"],
  },
  {
    id: "comments",
    kind: "Data dashboard",
    card: "deep",
    title: "Talking about AI",
    picture: { src: "/projects/talking-about-ai.webp", width: 1200, height: 750, alt: "A dashboard chart of comments per month from 2023 to 2026" },
    about: "Team of 3. Measures how people in Indonesia feel about AI at work and in education, from online comments.",
    learned: "Comparing opinions fairly means matching dates and language first.",
    skills: ["Sentiment analysis", "Scikit-learn", "Dashboards"],
    links: [{ label: "Code", href: "https://github.com/hans3I/telematika-topik3" }],
  },
];

export type Use = { where: string; kind: string; how: string; href?: string };

/** Skills by group. Each one lists where it was used, shown when it is picked. */
export const TOOLBOX: { title: string; skills: { name: string; used: Use[] }[] }[] = [
  {
    title: "AI & machine learning",
    skills: [
      { name: "PyTorch", used: [
        { where: "Bird calls", kind: "Competition, NPC DSC 2026", how: "Small networks that listen to short windows of sound.", href: "#birds" },
        { where: "Face spoofing detection", kind: "Competition, Find IT 2026", how: "Several image models combined to spot fake faces." },
        { where: "Disaster photos", kind: "Competition, Datavidia 11.0", how: "Compared aerial photos taken before and after a disaster." },
      ] },
      { name: "Scikit-learn", used: [
        { where: "Headline check", kind: "Competition, IFEST UNPAD 2026", how: "Text features and a fast first model.", href: "#headline" },
        { where: "Bird calls", kind: "Competition, NPC DSC 2026", how: "The classifier that names the bird.", href: "#birds" },
        { where: "Talking about AI", kind: "Project", how: "Checked how well the sentiment labels hold up.", href: "#comments" },
      ] },
      { name: "CatBoost", used: [
        { where: "EV demand", kind: "Competition, ISFEST 2026", how: "Made up 70% of the final forecast.", href: "#ev" },
        { where: "Cinema ticket forecast", kind: "Competition, JOINTS UGM 2026", how: "Forecast ticket sales a few days ahead." },
      ] },
      { name: "XGBoost", used: [
        { where: "Headline check", kind: "Competition, IFEST UNPAD 2026", how: "Compared each headline with its article.", href: "#headline" },
        { where: "Parcel status", kind: "Competition, Datavidia 11.0", how: "Tested for sorting parcels by delivery outcome." },
      ] },
      { name: "YOLOv8", used: [
        { where: "Traffic Light AI", kind: "Project", how: "Finds and counts vehicles in road photos.", href: "#traffic" },
      ] },
      { name: "OpenCV", used: [
        { where: "Traffic Light AI", kind: "Project", how: "Prepares road photos and draws the boxes.", href: "#traffic" },
        { where: "PixelFish", kind: "Project", how: "Picks the fish and the bar out of the screen.", href: "#pixelfish" },
        { where: "Face spoofing detection", kind: "Competition, Find IT 2026", how: "Prepared face images for training." },
      ] },
    ],
  },
  {
    title: "Programming",
    skills: [
      { name: "Python", used: [
        { where: "EV demand", kind: "Competition, ISFEST 2026", how: "Every step, from raw data to forecast.", href: "#ev" },
        { where: "Last mile", kind: "Course project", how: "Wrote the quick route method and the data loader.", href: "#delivery" },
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
        { where: "Nutrition calculator", kind: "Project", how: "All the calculations, right in the browser.", href: "#nutrition" },
        { where: "This portfolio", kind: "Project", how: "The waves and lettering on this page.", href: "https://github.com/hans3I/profile" },
      ] },
      { name: "C#", used: [
        { where: "Forest Guardian", kind: "Course project", how: "Unity scripts, including a first live status display.", href: "#forest" },
      ] },
      { name: "SQL", used: [
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "Tables and views for reviews and products.", href: "#detektif" },
        { where: "PanganBantu", kind: "Project", how: "Storing recipes, pantries and plans.", href: "#pangan" },
        { where: "Restaurant back office", kind: "Practice project", how: "Sales, menu and stock tables." },
      ] },
    ],
  },
  {
    title: "Development",
    skills: [
      { name: "Next.js", used: [
        { where: "Traffic Light AI", kind: "Project", how: "The traffic dashboard.", href: "#traffic" },
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "The full web app.", href: "#detektif" },
        { where: "This portfolio", kind: "Project", how: "The page you are reading.", href: "https://github.com/hans3I/profile" },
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
        { where: "Linux desktops", kind: "Experience", how: "Building and sharing my own desktop setups since 2022.", href: "https://github.com/hans3I/dots" },
      ] },
      { name: "PostgreSQL", used: [
        { where: "Detektif Kemasan", kind: "Competition prototype, AIC 2026", how: "Reviews, products and sign-in, hosted on Supabase.", href: "#detektif" },
        { where: "Restaurant back office", kind: "Practice project", how: "Sales reports and stock movements." },
      ] },
    ],
  },
];

export const TIMELINE: { when: string; where: string; what: string; more?: string[] }[] = [
  { when: "2021 to 2024", where: "SMAK 4 Penabur Jakarta", what: "Science track", more: [
    "Informatics & Technology Science Club: C++, algorithms, data visualisation, web programming, microcontrollers and sensors",
    // The word joiner keeps OSN-K on one line.
    "Trained for contests, from the PENABUR selection to the OSN-\u2060K Informatics stage",
  ] },
  { when: "2024 to now", where: "Universitas Padjadjaran", what: "Bachelor’s in Informatics Engineering, GPA 3.59/4.00" },
  { when: "May 2025 to January 2026", where: "BEM Kema FMIPA", what: "In charge of academic and career development programs for students" },
  { when: "October to December 2025", where: "AKAR 2025", what: "Liaison officer and mentor to participants" },
  { when: "February to December 2026", where: "HIMATIF", what: "Scientific affairs staff in the informatics student association" },
  { when: "November to December 2026", where: "Yayasan Wiyata Bakti Cendekia", what: "Requirements and UX intern on a digital clinic, in a team of 15 students", more: [
    "Worked on the web admin side of a telemedicine service with apps for patients and health workers",
    "Takeaway: settle the first phase early, and check that the prototype and the database agree before coding",
  ] },
];

export const EMAIL = "hanselstevb6@gmail.com";
export const SOCIALS: Link[] = [
  { label: "CV", href: "/Hansel_Stevan_Boike_CV.pdf" },
  { label: "GitHub", href: "https://github.com/hans3I" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hansel-stevan-boike-b6751b459" },
  { label: "Instagram", href: "https://www.instagram.com/hanselstevb/" },
];
