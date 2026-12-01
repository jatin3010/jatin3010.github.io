# Jatin's Portfolio: "The Target", a 3D stealth-game portfolio (design)

Date: 2026-12-02 · Status: ready for Jatin's approval (reviewed by three builder checks)

Items marked **(Claude's call)** were proposed by Claude and not objected to. They can be changed. Everything else was decided by Jatin.

## 1. Intent: what this is and why

Jatin is a freelance web developer (client sites in fashion, education and digital marketing). He wants a portfolio that:

1. **Impresses** within seconds. It should feel like a real 3D stealth game, inspired by the *feel* of the stealth games he loves, above all taking over someone's identity by disguising as them.
2. **Wins freelance clients** (business owners who want proof he can build their site).
3. **Gets job offers** (recruiters and developers who want skills, a résumé and how he works, often in a hurry).

The core idea: **the visitor plays an agent and Jatin is the target.** The visitor infiltrates a couture fashion show, takes on identities to steal Jatin's "project files" (his real client work), and in the end finds Jatin himself waiting in the VIP room with his profile and a "Hire me" pitch. The game *is* the pitch.

## 2. Goals, non-goals, anti-goals

**Goals**
- A playable, cinematic 3D stealth mission (Mission 01 · The Runway), released in steps (see §12: Quick view first, then the game on desktop, then phones).
- Every visitor can reach the projects, skills, résumé and contact without playing (Quick view), within about 1 second of landing.
- Project data comes from Jatin's GitHub, with hand-written stories on top. Adding a new project means a few lines of data and a rebuild.
- Visitors can tell Jatin which kind of message they're sending: a freelance enquiry or a job offer.

**Non-goals (launch)**
- Missions 02 (The Tower) and 03 (Neon District). They appear as "Coming soon" on mission select and get built later.
- Blog, CMS, accounts, leaderboards, multiplayer, saving progress across visits.
- Paid assets or paid services (except an optional domain later).

**Anti-goals (a failure even if it technically works)**
- A visitor in a hurry can't find the work, or leaves during a long loading bar.
- A copy of an existing game. No names, characters, logos, music, UI or levels from any commercial stealth franchise. The player agent must **not** have the famous "bald man, black suit, red tie, barcode" look. Generic genre mechanics (disguises, suspicion indicator, vision cones) are fine.
- Graphic violence. Knockouts are cartoon-style (a comic "bonk", the person falls asleep with stars or "Zzz"). No weapons, no blood, no killing.
- Anything that misrepresents Jatin's work.
- Frustration-quitting. Getting caught costs seconds, never the whole run.

## 3. Constraints

- **Budget:** free assets, free hosting. Optional domain (~₹800–1,000/yr) later.
- **No deadline.** Polish can continue after launch.
- **Private code stays private.** `gicw-website` is a private repo. Only what Jatin chooses to show (description, screenshots, live link gicw.in) appears. No code, no repo link.
- **Devices:** must work on desktop, laptop, tablet and phone, with quality scaled to the device.
- **Original IP only** (see anti-goals). All third-party assets must have licences that allow use on a public website. Prefer CC0 / CC-BY (with attribution). **(Claude's call)** Free "royalty-free, use in your projects, don't redistribute the raw files" licences (typical for free rigged characters and animation libraries) are also allowed, but only for assets embedded in the game's compressed model files, never offered as downloads and never committed as raw source files. Attributions are listed on a Credits screen, and each asset's source and licence are recorded in an asset list in the repo.
- Jatin already knows TypeScript and React (his Rise Academy project uses Next.js, Tailwind and TypeScript), so the codebase should stay in that world for maintainability.

## 4. Approaches considered

| # | Approach | Trade-off | Decision |
|---|---|---|---|
| 1 | **Vite + React + TypeScript + React Three Fiber, static site** | Smallest and fastest setup that still gives React for menus and HUD. A blog or per-project pages would need extra setup later. | **Chosen**: fastest load, free static hosting, React is familiar to Jatin. |
| 2 | Next.js (static export) + React Three Fiber | Same framework as Rise Academy, nicer for a future blog or SEO pages, but Next.js fights client-only 3D and adds weight and build complexity. | Rejected |
| 3 | Plain Three.js without React | Smallest code, but every menu, dossier and HUD is hand-built and harder for Jatin to change. | Rejected |
| — | Unity / Godot web export, Babylon.js | 10–40 MB engine download before anything moves (Unity/Godot), or heavier with no gain (Babylon). | Ruled out |

Art style options considered: stylised low-poly, **dark cinematic (chosen by Jatin)**, comic-book. Camera options considered: over-the-shoulder, angled top-down, fixed film cameras. **Jatin chose to let the visitor pick**, so both of the first two are offered (see §6.6). Fixed film cameras were dropped because they need hand-placed shots per room and are jarring when switching modes.

## 5. Site structure and visitor flow

```
LANDING (Quick view, static HTML)  ──"Play the mission"──►  LOADING/BRIEFING  ──►  MISSION SELECT
  projects · skills · résumé · contact                        (skippable)            01 The Runway  ▶
  always reachable from inside the game                                              02 The Tower   (Coming soon)
                                                                                     03 Neon District (Coming soon)
                                                    THE RUNWAY (play, ~5 min) ──► VIP ROOM (ending + pitch)
```

### 5.1 Quick view (landing page)
- Static, pre-rendered HTML. Readable by search engines, usable with JavaScript off, keyboard and screen-reader accessible.
- Contains: hero line ("Jatin: full-stack developer. Want to see what I can do? Play the mission, or skim below"), a big **Play the mission** button, all four launch projects (§9) (cards → detail), skills, résumé PDF download, the two contact actions (§5.5), and social links.
- Styled in the same dark cinematic visual language as the game (black, off-white, a single red accent, film grain), so it feels like part of the same world.
- Must be visible and interactive in about 1 s on a normal connection (target weight in §8).
- The game starts preloading in the background once Quick view is interactive, but only on capable devices and good connections (**Claude's call**).

### 5.2 Loading + briefing
- About 20 s of voice-style text over a dark shot of the venue: *"Target: Jatin. Full-stack developer. Clients in fashion, education and marketing. Every company wants him. Find out why."*
- The briefing covers the remaining asset download. **Skip** is always available. A loading percentage is shown subtly.
- The briefing also teaches the basics in one line each: move, take disguises, avoid suspicion, find the files.

### 5.3 Mission select
- Three missions. Only **01 · The Runway** is playable. 02 and 03 show "Coming soon" artwork.
- HUD-level buttons **Quick view** and **Hire me** are visible on every in-game screen.

### 5.4 Project files (in-game)
- Picking up a file pauses the game and opens a dossier: project name, client, "the mission" (what the client needed), "the tools" (tech stack), "the result" (what was built, outcomes), screenshots, **Visit live site** link, and a GitHub link if the repo is public.
- Closing the dossier resumes play. Files collected are tracked in the HUD ("Files 1/2").

### 5.5 VIP room (ending) and contact
- The visitor reaches the VIP room and the "target" is in the chair: Jatin (a character in the same style as the game's other people, plus his real photo on the dossier).
- Shows: short intro, skills, résumé download, **full dossier of all four launch projects** (including those not in this mission, so Rise Academy is never hidden), and two buttons:
  - **Hire me for a project**: the freelance enquiry form
  - **Offer me a job**: the job enquiry form
- The forms send to Jatin's email through a free form-handling service usable from a static site, with a clear "Message sent" confirmation and a fallback email address shown. The two forms are tagged so Jatin can tell them apart in his inbox.
- The same contact actions exist in Quick view and from the in-game **Hire me** button.

## 6. Game design: Mission 01 · The Runway

### 6.1 Setting
A night-time couture fashion show in a grand venue: the runway hall with spotlights through haze and rows of guests, backstage (wardrobe, makeup, racks of outfits), a photographers' pit, a production and control area, service corridors, and the VIP room. The two project files are **GICW** (Global India Couture Week) and **IFDC Global** (International Fashion Design Council). Both are real fashion clients, which is why this mission comes first.

**Branding is a switchable layer (Claude's call, delegated by Jatin).** The show is built **unbranded** as a fictional event, "Couture Night". All client branding (show name, logos on banners and screens, badge text, the "GICW team" name on staff) lives in one place and is **off by default**. It is switched on only after GICW (and IFDC, for any IFDC branding) agrees. The game's rules, including the show staff recognising their own colleagues, work identically either way. The project dossiers always name the clients, because that's ordinary portfolio use of Jatin's own work.

### 6.2 Characters and roles
| Role | Who notices someone wearing this disguise | Access it grants |
|---|---|---|
| Photographer (starting disguise) | other photographers (if close), security in staff areas | photographers' pit, hall |
| Stylist | the real stylists (GICW team) | backstage / wardrobe |
| Designer | the real designers (GICW team), security at the control area | design studio / control area |
| Model | security on stage entrance | the runway stage → final route to the VIP room |
| Security guard | other security | service corridors |

**Guests and models never become suspicious.** They are atmosphere. The exact rooms, file locations and disguise chain are left to the builder (§11), as long as the mission needs at least three disguise changes and takes a first-time player about 5 minutes.

### 6.3 Taking an identity
1. **Sneak** behind a person without being seen.
2. **Knock out** (cartoon-style, non-violent: they fall asleep with stars or "Zzz").
3. **Hide** them in a closet, laundry cart or wardrobe rack before anyone sees.
4. **Become them:** the player's outfit changes to theirs, and doors and areas for that role open.

An unhidden sleeping person who is seen makes the observer suspicious (the same "?" rules as below).

### 6.4 Suspicion and getting caught (Jatin's design)
- When a person who *can* notice you (security, or the GICW team who know their own colleagues) sees you somewhere your disguise doesn't belong, or sees you near their own team while wearing their team's outfit, a **"?"** appears over their head.
- A **5-second ring** fills around the "?". To escape you must either **break line of sight** (another room, behind a curtain, into a crowd) **or change into a different disguise**.
- If the ring fills, the "?" becomes a red **"!"**, the screen shows **COMPROMISED**, and the player **restarts from the start of the current area** (checkpoint per area, not the whole mission).
- A one-time hint teaches this the first time it happens: *"You've been noticed — break line of sight or change disguise!"* **(Claude's call)**
- Security guards have visible **vision cones**, always shown in Tactical mode and shown subtly in Immersive mode **(Claude's call)**.

### 6.5 Length and difficulty
- About 5 minutes for a first-time player. Forgiving: generous timing and clear signposting of objectives. The HUD always shows the current objective, the current disguise and the files collected.
- At any moment the visitor can jump to Quick view or straight to the VIP room ending ("Skip to the target").

### 6.6 Camera modes and controls (visitor chooses)
| | **Immersive** (over the shoulder) | **Tactical** (angled top-down) |
|---|---|---|
| Default on | desktop / laptop | phone / tablet |
| Move | WASD / arrow keys; on-screen joystick on touch | click / tap a destination (pathfinding) |
| Look | mouse | fixed angle, slight follow |
| Interact | **E** / tap the context button | click / tap the person or object |

- Switch any time with a HUD button or **V**. Both modes share the same level, characters and rules. The level must look finished from both viewpoints.
- Game pauses on **Esc** / pause button, and whenever the tab loses focus.

### 6.7 Art direction (Jatin chose dark cinematic)
- Moody spotlights through haze, warm highlights, glossy runway reflections, bloom, film grain, subtle depth of field, deep blacks. A single red accent in the UI.
- The cinematic feel comes mostly from **lighting and post-processing**, not heavy geometry: mid-detail models plus strong lighting.
- **How the 3D content gets made (Claude's call, delegated by Jatin):** no custom Blender modelling is planned (Blender isn't installed and nobody is assigned to model). The venue is assembled from free model packs (furniture, props, lights, clothing racks) plus architecture built from simple shapes in code (walls, runway, stage, curtains, stairs). Strong cinematic lighting carries the look. **Quality bar: a polished indie game, not movie-realistic humans.** If a free-pack piece can't be found, a simple stand-in built in code is used, not left out.
- **People:** free, professionally rigged humanoid characters (semi-realistic, one consistent style) with free animation sets (idle, walk, sneak, knock-out, fall asleep, carry or drag, outfit change, suspicious look). Each role gets a distinct outfit and silhouette so it's readable from both camera modes.
- **Sound (Claude's call):** ambient runway music and crowd murmur plus UI and stealth sounds, all from free licensed sources. Sound stays off until the visitor's first interaction (browser rule), with a mute button always visible.

## 7. Technology (approach 1)

- **Build:** Vite + React + TypeScript.
- **3D:** React Three Fiber, with its standard helper library (drei), a physics and collision engine (Rapier), a post-processing library for the cinematic effects, and navigation-mesh pathfinding for guard patrols and tap-to-move.
- **Assets:** glTF/GLB models with mesh compression (Draco or Meshopt) and GPU-compressed textures (KTX2/Basis). Assets are streamed by area.
- **Quality tiers:** auto-detected on first load (GPU and device class, measured frame rate), with a manual override in settings. Low tier: fewer post effects, smaller textures, fewer dynamic lights, shorter draw distance.
- **Hosting (Claude's call):** GitHub Pages **user site** at `https://jatin3010.github.io/` from a new **public** repo named `jatin3010.github.io` (checked: it doesn't exist yet, so nothing is replaced). Deployed by a GitHub Actions workflow (same pattern as Rise Academy: build on push to `main`, publish). Static files only, no server. Vite `base` is `/`. Canonical, Open Graph and structured-data URLs come from one `SITE_URL` setting, so moving to a custom domain later is a one-line change plus a `CNAME`.
- **Quick view** is pre-rendered to static HTML at build time from the same project data used by the game.
- **Device floor (Claude's call):** no WebGL2, or the game fails to start → the "Play" button explains this and the visitor stays in Quick view. Reference test devices: Jatin's own laptop and phone, plus Chrome's device and network throttling for a "mid-range phone" profile. Tier thresholds are tuned against those.
- **Analytics (Claude's call):** one free, cookieless, privacy-friendly analytics script (no cookie banner needed), with a few events: *play started, briefing skipped, file opened, compromised, mission completed, Quick view used, form sent (freelance / job)*. It answers whether the game helps or hurts. The script must stay within the Quick view weight budget.

### 7.1 Project data pipeline
- **(Claude's call, simpler than a CI token):** a local script (`npm run sync-projects`) reads Jatin's GitHub (user `jatin3010`) through the GitHub CLI he's already logged into: repo name, description, languages, homepage and topics. It writes a **committed snapshot** file. The CI build reads only the snapshot, so builds never depend on the GitHub API, never fail on rate limits, and need no secret token. The snapshot only contains allow-listed repos, and for private repos only the fields Jatin chose to show.
- A hand-written data file (one entry per project) adds: display title, client, "the mission", "the result", screenshots, live URL, whether to show a GitHub link, which game mission it belongs to, and display order. **Hand-written fields override GitHub fields.**
- Only projects listed in the hand-written file appear (an allow-list), so the profile-config repo and anything private never leak by accident.
- Screenshots live in the repo as optimised images. Capturing them is a one-off chore, not runtime. **Rise Academy's admin CRM screenshots must use demo data or be blurred. No real student or lead data is ever shown (Claude's call).**

## 8. Performance and quality targets

| Item | Target |
|---|---|
| Quick view: first paint / interactive | ≤ 1 s on 4G-class connections, page weight ≤ 300 KB excluding images that load lazily |
| Game code (JS) | ≤ 1 MB compressed |
| Runway assets: high tier | ≤ 35 MB total, streamed by area. The first playable area is ready by the end of the briefing on a ~20 Mbps connection. |
| Runway assets: low tier | ≤ 12 MB total |
| Frame rate | 60 fps on a mid-range laptop at high tier. ≥ 30 fps on a mid-range phone at low tier. |
| Accessibility | Quick view WCAG 2.2 AA. In game: pause, mute, reduced-motion setting (no camera shake or flashing), all text readable without sound. |
| SEO and sharing | Title, description, Open Graph image and structured data (Person + projects) on Quick view |

## 9. Projects at launch

| Project | What it is | Live | In Mission 01? | Notes |
|---|---|---|---|---|
| GICW | Global India Couture Week site | gicw.in | **Yes** (file 1) | Private repo: no code link. Show screenshots + live site. |
| IFDC Global | International Fashion Design Council site | ifdcglobal.com (checked: live) | **Yes** (file 2) | |
| Rise Academy | IELTS/English coaching site + private admin CRM (Next.js, Supabase, tests, CI) | jatin3010.github.io/rise-academy | No (future mission) | Strongest technical project. Featured in Quick view and the VIP dossier. |
| 6Digit Media | Digital marketing agency site | 6digitmedia.com | No (future mission) | |
| One Million Entertainment | Client site | — | No | **Left out for now (Jatin decided).** Not in the allow-list, so it appears nowhere. |

## 10. Content Jatin must provide

- Photo (for the VIP dossier) and a 2–3 line intro.
- Skills list, and a résumé PDF.
- Email address for enquiries, plus optional WhatsApp, LinkedIn and other links.
- Per project: what the client needed and what was built (a few lines each). Claude can draft these from the repos for Jatin to edit.
- Ask GICW (and IFDC Global) whether their branding and "team" characters may appear in the game. Until they agree, the branding layer stays off (§6.1). Not blocking.

## 11. Left to the builder

- The exact level layout, rooms, file locations, patrol routes and disguise chain within the rules of §6.
- The specific free asset packs, character models and animation sets (licence-checked), music and sound effects.
- Library choices within approach 1 (state management, specific post-processing passes, pathfinding library).
- Quality-tier detection method and thresholds.
- The form-handling service for contact forms.
- The Quick view visual layout, within the dark cinematic language.
- Exact briefing copy, HUD wording and hints (in English, plain and short).

## 12. Release steps (Claude's call, delegated by Jatin)

1. **Step 1: Quick view live.** Project data pipeline, Quick view, contact forms, résumé, SEO, analytics, and the GitHub Pages deploy. "Play the mission" is shown as *Coming soon*. This already does the core job of winning clients and job offers.
2. **Step 2: the game on laptops and desktops.** Loading and briefing, mission select, The Runway, the VIP room ending, both camera modes with mouse and keyboard, and high and low quality tiers. "Play the mission" goes live on desktop. Phone and tablet visitors see "Best played on a computer — explore the dossier instead" and stay in Quick view.
3. **Step 3: phones and tablets.** Touch controls (Tactical tap-to-move as the default, on-screen joystick for Immersive), phone tuning of the low tier, and real-device testing. Then the game opens to every device.

Each step is a complete, shippable state of the site.

## 13. Later (not at launch)

- Mission 02 · The Tower: tech headquarters, disguises are tech roles (designer, developer, server admin, CEO). Likely home for the about, skills and 6Digit content.
- Mission 03 · Neon District: a night-time city block where each building is a client's business. Likely home for Rise Academy.
- Optional custom domain.
