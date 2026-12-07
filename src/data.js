// Everything on the site that is about Qi lives in this file.
// Edit text here; the components only handle layout and animation.

import senzu from "./assets/images/senzu.webp";
import bookExplorer from "./assets/images/bookexplorer.webp";
import cryptoSense from "./assets/images/cryptoanalysis.webp";
import conveyTown from "./assets/images/conveytown.webp";
import ametek from "./assets/images/ametek.png";
import kanzom from "./assets/images/kanzom.png";
import northeastern from "./assets/images/northeastern.png";
import wgu from "./assets/images/wgu.png";

export const profile = {
  name: "Qi Chen",
  handle: "qich3n",
  role: "Software engineer",
  tagline: "Full-stack by trade, AI engineering by training.",
  openToWork: true,
  email: "chen.qi3@northeastern.edu",
  github: "https://github.com/qich3n",
  linkedin: "https://www.linkedin.com/in/qi-chen-640b67208/",
  resume:
    "https://drive.google.com/file/d/1ogQnL9oweDVcU2syCvHts_SPobqZXvy0/view?usp=share_link"
};

// Shown in `cat about.md`. Each string is a paragraph.
export const about = [
  "I'm Qi, a software engineer who likes taking an idea all the way to something people can click on: a fitness social network, a place to find your next book, a dashboard that reads the mood of the crypto market.",
  "I studied Computer Science at Northeastern University, then went back for a Master's in Software Engineering with a focus on AI Engineering at Western Governors University. Along the way I've written machine-control software for diamond lathes and shipped full-stack features on an agile team.",
  "Right now I'm looking for my next role, somewhere I can keep building across the stack and put the AI side of my training to work."
];

// Newest first. `hash` is decorative (shown like a git commit id).
export const work = [
  {
    hash: "k4nz0m7",
    role: "Software Engineer Intern",
    company: "Kanzom",
    logo: kanzom,
    date: "Aug 2023 – Dec 2024",
    bullets: [
      "Built and improved features for web applications in an agile team, with pair programming and code review as part of the daily routine.",
      "Worked across the stack to deliver features that scale.",
      "Collaborated with cross-functional teams to ship quality releases."
    ],
    tags: ["full-stack", "agile", "web"]
  },
  {
    hash: "a3t3k22",
    role: "Software Engineer Intern",
    company: "AMETEK Precitech",
    logo: ametek,
    date: "Jun 2022 – Dec 2022",
    bullets: [
      "Developed front-end components for the Machine Control Software (MCS) that runs ophthalmic diamond lathe machines, in C# and .NET.",
      "Wrote technical documentation that made onboarding faster and kept team knowledge in one place."
    ],
    tags: ["c#", ".net", "desktop ui"]
  }
];

export const projects = [
  {
    slug: "senzu",
    name: "Senzu",
    blurb: "A fitness social media platform.",
    image: senzu,
    url: "https://master--teamsenzu.netlify.app"
  },
  {
    slug: "book-explorer",
    name: "Book Explorer",
    blurb: "A place to discover your next favorite book.",
    image: bookExplorer,
    url: "https://book-exploration.netlify.app"
  },
  {
    slug: "cryptosense",
    name: "CryptoSense",
    blurb: "Analyzes the current market sentiment around cryptocurrencies.",
    image: cryptoSense,
    url: "https://crypto-sentiment-analyzer-l2sz.onrender.com"
  },
  {
    slug: "convey-town",
    name: "Convey Town: Art Gallery",
    blurb:
      "An online meeting space: a 2D, game-like world with video chat, plus an art gallery.",
    image: conveyTown,
    url: "https://spring24-project-s24-group-412.onrender.com/"
  }
];

// Rough self-assessment, drawn as ASCII bars.
export const strengths = [
  {area: "frontend / design", level: 90},
  {area: "backend", level: 85},
  {area: "programming", level: 85}
];

export const tools = [
  "javascript",
  "react",
  "node.js",
  "npm",
  "html",
  "css",
  "python",
  "sql",
  "docker",
  "c#",
  ".net"
];

export const education = [
  {
    school: "Western Governors University",
    logo: wgu,
    degree: "M.S. Software Engineering, AI Engineering",
    date: "Feb 2026",
    short: "ms se/ai eng · wgu '26"
  },
  {
    school: "Northeastern University",
    logo: northeastern,
    degree: "B.S. Computer Science",
    date: "May 2024",
    short: "bs cs · northeastern '24"
  }
];

// The loading screen "boots" these lines. [text, status] — status is optional.
export const bootLog = [
  ["QI-BIOS v2.0 · booting qich3n.me", "head"],
  ["mount /edu/northeastern/bs-cs", "2024"],
  ["load  /work/ametek-precitech", "c#/.net"],
  ["load  /work/kanzom", "full-stack"],
  ["mount /edu/wgu/ms-ai-engineering", "2026"],
  ["index ~/projects (4 found)", "ok"],
  ["status: open_to_work=true", "note"],
  ["starting session for guest", "last"]
];
