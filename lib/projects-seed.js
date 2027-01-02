/* The projects as they are hand-written in index.html (made by tools/extract-projects.py).
   The Studio app starts from this; the website uses site/content once published. */
export const PROJECTS_SEED = {
 "main": [
  {
   "id": "oruinwan",
   "name": "Oruinwan",
   "hidden": false,
   "preview": "Oruinwan",
   "scene": "lagrange",
   "label": "ORUINWAN.SYS",
   "tagline": "Three people.\nOne conversation.",
   "what": "A team workspace: chat, calls, tasks, notes and AI in one app instead of five.",
   "points": [
    "One interface that adapts from phone to tablet split view to desktop.",
    "Context stays linked: a message becomes a task that points back to it.",
    "My biggest build so far, at 1,195 commits with end-to-end tests."
   ],
   "chips": [
    "React 19",
    "Tailwind",
    "Socket.IO",
    "Yjs",
    "Capacitor"
   ],
   "live": "https://oruinwan.poelys.com",
   "repo": "https://github.com/thrishankkuntimaddi/Oruinwan",
   "story": "oruinwan"
  },
  {
   "id": "expensetracker",
   "name": "Expense Tracker",
   "hidden": false,
   "preview": "Expense Tracker",
   "scene": "binary",
   "label": "EXPENSE.SYS",
   "tagline": "Money in, money out.\nKept in balance.",
   "what": "A calm personal finance app for expenses, bills, budgets and trip splits.",
   "points": [
    "Type “chai 20 vada 15” and it logs two categorised expenses.",
    "One clear “safe to spend today” number instead of confusing charts.",
    "The same soft glass design on web, Android and desktop."
   ],
   "chips": [
    "React",
    "PWA",
    "Capacitor",
    "Tauri",
    "Firebase"
   ],
   "live": "https://expensetracker-in.web.app/",
   "repo": "https://github.com/thrishankkuntimaddi/ExpenseTracker",
   "story": "expense"
  },
  {
   "id": "sentinelflight",
   "name": "SentinelFlight",
   "hidden": false,
   "preview": "SentinelFlight",
   "scene": "debris",
   "label": "SENTINEL.SYS",
   "tagline": "Navigate around\nthe hazards.",
   "what": "A 3D space game where you launch real rockets past real orbital debris.",
   "points": [
    "Complex orbit data turned into a clear game interface with four cameras.",
    "A Three.js scene that stays smooth because the maths runs in Web Workers.",
    "An AI copilot I trained that was 100% safe on 200 unseen tests."
   ],
   "chips": [
    "Three.js",
    "WebGL",
    "Web Workers",
    "Python",
    "PyTorch"
   ],
   "live": "https://sentinelflight.poelys.com/",
   "repo": "https://github.com/thrishankkuntimaddi/Enhanced-Space-Debris-Avoidance-and-Trajectory-Optimization-System",
   "story": "sentinel"
  },
  {
   "id": "learnvianotes",
   "name": "LearnViaNotes",
   "hidden": false,
   "preview": "LearnViaNotes",
   "scene": "solar",
   "label": "LEARN.SYS",
   "tagline": "One concept\nat a time.",
   "what": "A study platform: public notes for 22 subjects, with groups, classrooms and revision tools.",
   "points": [
    "Any public note opens without an account, and can be read aloud.",
    "Flashcards, quizzes, exam plans and a focus timer sit around your notes.",
    "Ask AI answers from notes you can read, and names the ones it used."
   ],
   "chips": [
    "Next.js",
    "TypeScript",
    "PostgreSQL",
    "Prisma",
    "Redis"
   ],
   "live": "https://www.learnvianotes.in/",
   "repo": "",
   "story": "learn"
  }
 ],
 "more": [
  {
   "id": "yormenu",
   "name": "YorMenu",
   "hidden": false,
   "link": "https://yormenu.poelys.com/",
   "status": "Live",
   "live": true,
   "word": "MENU",
   "what": "Runs a restaurant’s whole dinner: tables, waiter app, kitchen tickets, billing and a QR menu for guests.",
   "stack": "React · TypeScript · Firebase"
  },
  {
   "id": "hasta",
   "name": "Hasta",
   "hidden": false,
   "link": "https://github.com/thrishankkuntimaddi/hasta",
   "status": "Open source",
   "live": false,
   "word": "HAND",
   "what": "Teach your computer your own hand gestures, and talk to it. Camera frames never leave the machine.",
   "stack": "Python · MediaPipe · Whisper"
  },
  {
   "id": "trackpad",
   "name": "Trackpad",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/trackpad/",
   "status": "Live",
   "live": true,
   "word": "SWIPE",
   "what": "Turns an Android phone into a Bluetooth trackpad and keyboard. Nothing to install on the computer.",
   "stack": "Kotlin · Bluetooth HID"
  },
  {
   "id": "interstellar",
   "name": "Interstellar",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/interstellar/",
   "status": "Live",
   "live": true,
   "word": "FAR",
   "what": "A 15-minute real-time journey to a black hole, and a flight game with a talking copilot.",
   "stack": "Three.js · GLSL · Web Speech"
  },
  {
   "id": "rccrawlers",
   "name": "RC Crawlers",
   "hidden": false,
   "link": "https://github.com/thrishankkuntimaddi/my-rovers",
   "status": "In development",
   "live": false,
   "word": "ROVER",
   "what": "A numbered series of home-built rovers, driven over Wi-Fi from a tablet cockpit app I designed.",
   "stack": "ESP32 · Arduino · Android"
  },
  {
   "id": "willai",
   "name": "WillAI",
   "hidden": false,
   "link": "https://willai-564c9.web.app/",
   "status": "Beta",
   "live": false,
   "word": "WORK",
   "what": "Compares your job with today’s live openings, shows what AI already handles, and plans your next move.",
   "stack": "Node.js · PostgreSQL · Firebase · LLMs"
  },
  {
   "id": "nolauncher",
   "name": "NoLauncher",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/nolauncher/",
   "status": "Live",
   "live": true,
   "word": "QUIET",
   "what": "An Android home screen with seven names, no icons, and time limits it holds you to.",
   "stack": "Kotlin · Jetpack Compose"
  },
  {
   "id": "slate",
   "name": "Slate",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/slatelauncher/",
   "status": "Beta",
   "live": false,
   "word": "TABLET",
   "what": "A tablet home screen for Android with folders, a dock and widget stacks that move on by themselves.",
   "stack": "Kotlin · Jetpack Compose"
  },
  {
   "id": "meditation",
   "name": "Meditation",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/Meditation/",
   "status": "Live",
   "live": true,
   "word": "CALM",
   "what": "A quiet breathing app that silences your other devices while you practise.",
   "stack": "React · Capacitor · Tauri"
  },
  {
   "id": "emailcooldown",
   "name": "Email Cooldown",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/Email-Queue-Tracker-App/",
   "status": "Live",
   "live": true,
   "word": "READY",
   "what": "Shows which of your email accounts can send now, and counts down the ones that can’t.",
   "stack": "React · Firebase · Tauri"
  },
  {
   "id": "androidtabletasamacscreen",
   "name": "Android tablet as a Mac screen",
   "hidden": false,
   "link": "https://thrishankkuntimaddi.github.io/screencast-to-tablet/",
   "status": "Guide",
   "live": false,
   "word": "SCREEN",
   "what": "A step-by-step guide to extending a MacBook onto an Android tablet over Wi-Fi, with credit to the apps that do the work.",
   "stack": "BetterDisplay · Sunshine · Moonlight"
  }
 ],
 "orbit": [
  {
   "id": "oruinwan",
   "name": "Oruinwan",
   "link": "https://oruinwan.poelys.com",
   "word": "TEAMS",
   "hidden": false
  },
  {
   "id": "expensetracker",
   "name": "Expense Tracker",
   "link": "https://expensetracker-in.web.app/",
   "word": "CASH",
   "hidden": false
  },
  {
   "id": "sentinelflight",
   "name": "SentinelFlight",
   "link": "https://sentinelflight.poelys.com/",
   "word": "FLY",
   "hidden": false
  },
  {
   "id": "learnvianotes",
   "name": "LearnViaNotes",
   "link": "https://www.learnvianotes.in/",
   "word": "NOTES",
   "hidden": false
  },
  {
   "id": "yormenu",
   "name": "YorMenu",
   "link": "https://yormenu.poelys.com/",
   "word": "MENU",
   "hidden": false
  },
  {
   "id": "willai",
   "name": "WillAI",
   "link": "https://willai-564c9.web.app/",
   "word": "WORK",
   "hidden": false
  },
  {
   "id": "interstellar",
   "name": "Interstellar",
   "link": "https://thrishankkuntimaddi.github.io/interstellar/",
   "word": "FAR",
   "hidden": false
  }
 ]
};
