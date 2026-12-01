# Step 1: Quick View Live, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Jatin's portfolio "Quick view" to `https://jatin3010.github.io/`: a fast, static, dark-cinematic page with four projects, skills, résumé, and two contact forms, fed from GitHub data. "Play the mission" is shown as *Coming soon*.

**Architecture:** Vite + React + TypeScript. The page is rendered to static HTML at build time (React `renderToString` via a Vite SSR build plus a small prerender script), then hydrated on the client for form handling. Project data is a hand-written allow-list merged with a committed GitHub snapshot that a local script (`gh` CLI) refreshes. GitHub Actions builds and deploys to GitHub Pages.

**Tech Stack:** Node 24, Vite, React 19, TypeScript (erasable syntax only, so Node runs `scripts/*.ts` directly), Vitest + jsdom + Testing Library + axe-core, Web3Forms (contact), GoatCounter (cookieless analytics), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-02-3d-stealth-portfolio-design.md` (this plan implements §12 Step 1, plus §5.1, §5.5, §7, §7.1, §8 (Quick view rows), §9, §10).

## Global Constraints

- Site URL is `https://jatin3010.github.io/`. It's defined once as `SITE_URL` in `src/site.ts` and every absolute URL is built from it. GitHub owner `jatin3010`. Repo name `jatin3010.github.io` (public). Vite `base: '/'`.
- Node ≥ 24. Every relative import of a `.ts` file uses the `.ts` extension. `tsconfig` has `erasableSyntaxOnly: true` (no enums or namespaces) and `verbatimModuleSyntax: true`. **Type-only imports always use `import type`**, otherwise Node's type stripping crashes `scripts/*.ts` at runtime. Vitest runs with `globals: true`, so test files use `test`/`expect`/`vi` without importing them, and Testing Library cleans up after each test automatically.
- Launch projects, in display order: **Rise Academy, GICW, IFDC Global, 6Digit Media**. **One Million Entertainment is not shown anywhere** (no card, no text, no link).
- `gicw-website` is private: never output its GitHub URL, description, languages or code. Show only the hand-written copy, screenshots and `https://www.gicw.in/`.
- No real student or lead data from Rise Academy's admin CRM in any image. Step 1 uses public landing-page screenshots only.
- Quick view weight: HTML + CSS + JS + fonts in `dist/`, gzip-compressed, **≤ 300 KB** total. Images are excluded but must be lazy-loaded, except the hero photo.
- Lighthouse (mobile, default throttling) on the deployed URL: **Performance ≥ 95, Accessibility 100, SEO 100, Best Practices ≥ 95**. This stands in for "≤ 1 s on 4G-class".
- WCAG 2.2 AA. Colour tokens: background `#0a0a0a`, text `#f2efe9`, muted text `#a8a29e`, accent red `#e11d2a`. **Red is never used for normal-size text on the dark background** (contrast 4.15:1). It's only used as a button or badge background with `#f2efe9` text that is large (≥ 24 px, or ≥ 18.66 px bold — #f2efe9 on red is 4.15:1, so it only meets the 3:1 large-text rule) or for text ≥ 24 px. Film grain is static, with no animation under `prefers-reduced-motion`.
- Exact UI copy: hero line **"Want to see what I can do? Skim my files below — the playable mission is coming soon."**; hero button **"Play the mission"** plus badge **"Coming soon"**; contact buttons **"Hire me for a project"** and **"Offer me a job"**; success message **"Message sent — I'll reply within 2 working days."**; failure message **"Couldn't send. Email me directly at {email}."**
- English only. Original content only: no names, logos or art from any commercial game.
- Analytics: GoatCounter only, no cookies. Its `count.js` is **self-hosted** at `public/count.js` (downloaded once from `https://gc.zgo.at/count.js`), so it counts toward the weight budget. Step 1 fires only `form-sent-freelance` and `form-sent-job`.
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **JavaScript off or hydration fails:** the contact forms must still send, as plain HTML POSTs to Web3Forms that redirect back to `SITE_URL#thanks`. → Task 6 test `form works without JavaScript`.
2. **Form service down, offline, or blocked by an ad blocker:** show the failure message with the email address, and **keep what the visitor typed**. → Task 6 test `keeps typed values when sending fails`.
3. **Double-click on Send:** exactly one request. The button is disabled while sending. → Task 6 test `sends once on double submit`.
4. **Copy containing `<`, `&` or `</script>`** (a project description, the intro): escaped in HTML, and it can't break out of the JSON-LD `<script>`. → Task 7 test `escapes </script> in JSON-LD`.
5. **A screenshot path that doesn't exist, or leftover placeholder content:** the deploy fails before publishing. → Task 4 tests for `findPlaceholders` / `findMissingAssets`.

---

## File Structure

```
.gitignore                      node_modules, dist, dist-ssr, .superpowers
package.json / tsconfig.json / vite.config.ts (also holds the Vitest config)
index.html                      shell with <!--head--> and <div id="app"><!--app--></div> markers
public/
  404.html                      static "Lost, agent?" page linking to /
  resume.pdf                    Jatin's résumé (content)
  images/profile.webp           Jatin's photo (content)
  images/projects/<slug>/desktop.webp, mobile.webp
  og.png                        1200×630 share image (Task 8)
  count.js                      self-hosted GoatCounter script (Task 7)
src/
  site.ts                       SITE_URL, GITHUB_OWNER
  data/types.ts                 RepoSnapshot, ManualProject, Project, Profile, MissionId
  data/snapshot.ts              toSnapshot(): GitHub API JSON → RepoSnapshot
  data/projects.ts              mergeProjects(): allow-list + snapshot → Project[]
  data/projects.manual.ts       hand-written project entries (the allow-list)
  data/projects.snapshot.json   generated by scripts/sync-projects.ts (committed)
  data/profile.ts               name, intro, skills, links, email, keys
  data/content-check.ts         findPlaceholders(), findMissingAssets()
  contact/enquiry.ts            validateEnquiry(), buildEnquiryPayload(), submitEnquiry()
  analytics/track.ts            track()
  quickview/QuickView.tsx       page composition
  quickview/Hero.tsx, ProjectDossier.tsx, Skills.tsx, ContactForm.tsx, Footer.tsx
  quickview/quickview.css       tokens, layout, grain
  seo/head.ts                   buildHead(), buildSitemap(), buildRobots()
  build/budget.ts               measureBudget() (no side effects; tested)
  entry-server.tsx              render(), head(), sitemap(), robots()
  main.tsx                      hydrate or render
scripts/
  sync-projects.ts              gh → projects.snapshot.json
  check-content.ts              runs content-check, exits 1 on problems
  prerender.ts                  dist-ssr → dist/index.html, sitemap.xml, robots.txt
  check-budget.ts               thin CLI: measureBudget('dist'), exit 1 if over 300 KB
.github/workflows/deploy.yml
```

`ProjectDossier` and `track()` are built so Step 2 can reuse them for the in-game file screens.

---

### Task 1: Scaffold, git and test runner

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/site.ts`, `src/main.tsx`
- Test: `src/site.test.ts`

**Interfaces:**
- Produces: `SITE_URL: string` (`'https://jatin3010.github.io/'`), `GITHUB_OWNER: string` (`'jatin3010'`) from `src/site.ts`. npm scripts `dev`, `build`, `test`, `typecheck`.

- [ ] **Step 1:** `git init -b main` in `c:\Users\jatin\Desktop\JatinPortfolio`. Write `.gitignore` with `node_modules/`, `dist/`, `dist-ssr/`, `.superpowers/`, `*.local`.
- [ ] **Step 2:** Create `package.json` (`"name": "jatin3010.github.io"`, `"private": true`, `"type": "module"`, `"engines": {"node": ">=24"}`). Install `react react-dom` and dev deps `vite @vitejs/plugin-react typescript vitest jsdom @testing-library/react axe-core @types/react @types/react-dom @types/node`.
- [ ] **Step 3:** `tsconfig.json`: `target ES2022`, `module ESNext`, `moduleResolution bundler`, `jsx react-jsx`, `strict`, `noEmit`, `allowImportingTsExtensions`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `resolveJsonModule`, `skipLibCheck`, `types ["node","vite/client","vitest/globals"]`, include `src`, `scripts`. `vite.config.ts`: react plugin, `base: '/'`, `test: { environment: 'jsdom', globals: true }`.
- [ ] **Step 4: Write the failing test** `src/site.test.ts`

```ts
import { SITE_URL, GITHUB_OWNER } from './site.ts';
test('site constants', () => {
  expect(SITE_URL).toBe('https://jatin3010.github.io/');
  expect(GITHUB_OWNER).toBe('jatin3010');
});
```

- [ ] **Step 5:** Run `npx vitest run src/site.test.ts`. Expected: FAIL (cannot resolve `./site.ts`).
- [ ] **Step 6:** Create `src/site.ts`. Create `index.html` with `<html lang="en">`, `<!--head-->` inside `<head>`, `<div id="app"><!--app--></div>`, and `<script type="module" src="/src/main.tsx">`. `src/main.tsx` renders a placeholder `<h1>Jatin</h1>`: `hydrateRoot` when `#app` has a `firstElementChild`, otherwise `createRoot(...).render`. Scripts: `"dev": "vite"`, `"build": "vite build"`, `"test": "vitest run"`, `"typecheck": "tsc --noEmit"`.
- [ ] **Step 7:** Run `npm test && npm run typecheck && npm run build`. Expected: 1 test passes, no type errors, `dist/index.html` exists.
- [ ] **Step 8: Commit** `chore: scaffold Vite + React + TS portfolio`

---

### Task 2: Project data model and merge

**Files:**
- Create: `src/data/types.ts`, `src/data/projects.ts`
- Test: `src/data/projects.test.ts`

**Interfaces:**
- Produces (in `types.ts`):

```ts
export type MissionId = 'runway' | 'tower' | 'neon';
export interface RepoSnapshot { name: string; isPrivate: boolean; description: string | null; homepage: string | null; topics: string[]; languages: string[]; updatedAt: string }
export interface Screenshot { src: string; alt: string; width: number; height: number }
export interface ManualProject { slug: string; repo: string; title: string; client: string; need: string; result: string; tools?: string[]; liveUrl: string; showGithub: boolean; mission: MissionId; order: number; screenshots: Screenshot[] }
export interface Project extends Omit<ManualProject, 'tools'> { tools: string[]; githubUrl: string | null }
export interface Profile { name: string; role: string; intro: string; photo: Screenshot; skills: { group: string; items: string[] }[]; email: string; links: { label: string; url: string }[]; resumeUrl: string; formAccessKey: string; analyticsCode: string }
```

- Produces (in `projects.ts`): `mergeProjects(snapshot: RepoSnapshot[], manual: ManualProject[]): Project[]`

- [ ] **Step 1: Write the failing tests** in `src/data/projects.test.ts`, using two snapshot fixtures (`rise-academy` public with languages `['TypeScript','JavaScript']`; `gicw-website` private) and matching manual fixtures:

```ts
test('only manual (allow-listed) projects, sorted by order', ...)        // snapshot has an extra repo 'jatin3010' → not in result; order 2 then 1 → sorted
test('private repo never gets a githubUrl, even if showGithub', ...)     // gicw → githubUrl === null
test('public repo with showGithub gets its URL', ...)                    // → 'https://github.com/jatin3010/rise-academy'
test('manual tools override snapshot languages', ...)                    // tools: ['Next.js','Supabase'] wins
test('falls back to snapshot languages when tools missing', ...)         // → ['TypeScript','JavaScript']
test('unknown repo fails loudly', () => {
  expect(() => mergeProjects([], [riseManual])).toThrow('Unknown repo "rise-academy" — run npm run sync-projects');
});
```

- [ ] **Step 2:** Run `npx vitest run src/data/projects.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `mergeProjects` in `src/data/projects.ts`. GitHub URL: `` `https://github.com/${GITHUB_OWNER}/${repo}` `` only when `showGithub && !snapshot.isPrivate`.
- [ ] **Step 4:** Run the tests. Expected: 6 pass.
- [ ] **Step 5: Commit** `feat: project data model and merge`

---

### Task 3: GitHub sync script and snapshot

**Files:**
- Create: `src/data/snapshot.ts`, `scripts/sync-projects.ts`, `src/data/projects.snapshot.json` (generated)
- Test: `src/data/snapshot.test.ts`

**Interfaces:**
- Consumes: `RepoSnapshot` (Task 2), `manualProjects` from `src/data/projects.manual.ts`. **That file is created by Task 4. In this task, create it with the four entries' `slug`, `repo`, `mission` and `order` filled, and every other text field set to `'TODO: …'`.**
- Produces: `toSnapshot(repo: GitHubRepoJson, languages: Record<string, number>): RepoSnapshot`, where `GitHubRepoJson` is `{ name: string; private: boolean; description: string | null; homepage: string | null; topics?: string[]; pushed_at: string }`. npm script `sync-projects`.

- [ ] **Step 1: Write the failing tests** in `src/data/snapshot.test.ts`:

```ts
test('public repo keeps description, homepage, topics', ...)
test('private repo nulls description and homepage, empties topics and languages', ...)   // isPrivate true → description null, homepage null, topics [], languages []
test('languages ordered by bytes, largest first', () => {
  expect(toSnapshot(pub, { CSS: 10, TypeScript: 300, JavaScript: 50 }).languages).toEqual(['TypeScript', 'JavaScript', 'CSS']);
});
test('output has exactly the RepoSnapshot keys', () => {
  expect(Object.keys(toSnapshot(pubWithExtras, {})).sort()).toEqual(['description','homepage','isPrivate','languages','name','topics','updatedAt']);
});
```

- [ ] **Step 2:** Run `npx vitest run src/data/snapshot.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `toSnapshot` (`updatedAt` = `pushed_at`). Implement `scripts/sync-projects.ts`: for each unique `repo` in `manualProjects`, use `execFileSync('gh', ['api', 'repos/jatin3010/<repo>'])` and `.../languages`, then `toSnapshot`. Sort by `name` and write `src/data/projects.snapshot.json` with 2-space JSON and a trailing newline. If `gh` fails, print `gh failed for <repo> — run "gh auth status"` and exit 1. Add `"sync-projects": "node scripts/sync-projects.ts"`.
- [ ] **Step 4:** Run `npm test`. Expected: all pass. Run `npm run sync-projects`. Expected: the snapshot has 4 entries (`6digit`, `gicw-website`, `ifdcglobal`, `rise-academy`), and `gicw-website` has `"description": null`.
- [ ] **Step 5: Commit** `feat: GitHub project snapshot sync`

---

### Task 4: Content, screenshots and content check

**Files:**
- Create: `src/data/profile.ts`, `src/data/content-check.ts`, `scripts/check-content.ts`, `public/images/projects/{rise-academy,gicw,ifdc,sixdigit}/{desktop,mobile}.webp`
- Modify: `src/data/projects.manual.ts` (fill real copy)
- Test: `src/data/content-check.test.ts`

**Interfaces:**
- Consumes: `Profile`, `ManualProject` (Task 2).
- Produces: `profile: Profile`, `manualProjects: ManualProject[]`, `findPlaceholders(value: unknown, path?: string): string[]` (dotted paths of strings that start with `TODO:`), `findMissingAssets(paths: string[], publicDir: string): string[]`. npm script `check-content`.

- [ ] **Step 1: Write the failing tests:**

```ts
test('finds nested TODO strings with their paths', () => {
  expect(findPlaceholders({ a: 'ok', b: [{ c: 'TODO: photo' }] })).toEqual(['b.0.c']);
});
test('no placeholders → empty', ...)
test('reports asset paths missing under publicDir', ...)  // tmp dir with one real file; ['/images/x.webp','/missing.webp'] → ['/missing.webp']
```

- [ ] **Step 2:** Run. Expected: FAIL. Implement both functions. Run. Expected: PASS.
- [ ] **Step 3:** Fill `projects.manual.ts`:

| slug | repo | title | client | liveUrl | showGithub | mission | order |
|---|---|---|---|---|---|---|---|
| `rise-academy` | `rise-academy` | Rise Academy | Rise Academy, Gurugram | `https://jatin3010.github.io/rise-academy/` | true | `neon` | 1 |
| `gicw` | `gicw-website` | Global India Couture Week | GICW | `https://www.gicw.in/` (tools: `['HTML', 'CSS', 'JavaScript']`, hand-written because the private repo exposes none) | false | `runway` | 2 |
| `ifdc` | `ifdcglobal` | IFDC Global | International Fashion Design Council | `https://ifdcglobal.com/` | true | `runway` | 3 |
| `sixdigit` | `6digit` | 6Digit Media | 6Digit Media | `https://6digitmedia.com/` | true | `tower` | 4 |

Draft `need` and `result` (2–3 sentences each, plain English, no invented numbers) from each repo's README and live site. Rise Academy's `result` mentions the private admin CRM (students, fees, WhatsApp messages, Excel reports) and its automated tests and deploys. Jatin reviews this copy at the end of Task 10.
- [ ] **Step 4:** Capture screenshots as one-off commands, adding no dependencies. First run `npx -y playwright install chromium`, then use `npx -y playwright screenshot --viewport-size "1440,900" <liveUrl> tmp.png` for desktop and `--viewport-size "390,844"` for mobile, then convert to WebP at quality ~75 with a one-off `npx` image tool (not a project dependency) into `public/images/projects/<slug>/desktop.webp` / `mobile.webp`. Each file must be ≤ 150 KB. Rise Academy: landing page only, never `/admin`. Record `width`, `height` and descriptive `alt` in the manual entries.
- [ ] **Step 5:** Write `profile.ts`: `name: 'Jatin'`, `role: 'Full-stack web developer'`, `resumeUrl: '/resume.pdf'`, `photo.src: '/images/profile.webp'`. Until Jatin supplies them (Task 10), use `skills: [{ group: 'TODO: skills', items: [] }]`, `links: [{ label: 'TODO: links', url: 'TODO: url' }]`, and set `intro`, `email`, `formAccessKey` and `analyticsCode` to `'TODO: …'`.
- [ ] **Step 6:** `scripts/check-content.ts` checks `profile` and `manualProjects`. It runs `findPlaceholders`, plus `findMissingAssets` over every screenshot `src`, `photo.src` and `resumeUrl` against `public/`. It prints each problem and exits 1 if there are any. Add `"check-content": "node scripts/check-content.ts"`. Run it. Expected: exit 1, listing only the profile `TODO`s plus `/images/profile.webp` and `/resume.pdf`.
- [ ] **Step 7: Commit** `feat: launch project content, screenshots and content check`

---

### Task 5: Enquiry logic and analytics

**Files:**
- Create: `src/contact/enquiry.ts`, `src/analytics/track.ts`
- Test: `src/contact/enquiry.test.ts`, `src/analytics/track.test.ts`

**Interfaces:**
- Produces:

```ts
export type EnquiryKind = 'freelance' | 'job';
export interface EnquiryInput { name: string; email: string; company: string; message: string; botcheck: string }
export type Validation = { ok: true } | { ok: false; errors: Partial<Record<'name' | 'email' | 'company' | 'message', string>> };
export function validateEnquiry(input: EnquiryInput): Validation;
export function buildEnquiryPayload(input: EnquiryInput, kind: EnquiryKind, accessKey: string): Record<string, string>;
export function submitEnquiry(input: EnquiryInput, kind: EnquiryKind, accessKey: string, fetchFn?: typeof fetch): Promise<'sent' | 'failed'>;
export const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
// track.ts
export type AnalyticsEvent = 'play-started' | 'briefing-skipped' | 'file-opened' | 'compromised' | 'mission-completed' | 'quickview-used' | 'form-sent-freelance' | 'form-sent-job';
export function track(event: AnalyticsEvent): void;
```

- [ ] **Step 1: Write the failing tests:**

```ts
test('valid input passes', ...)                                       // name 'Asha', email 'asha@x.in', message 10+ chars
test('name required, trimmed, ≤ 100', ...)                            // '  ' → errors.name
test('email must look like an email', ...)                            // 'asha@' → errors.email
test('message 10–5000 chars', ...)                                    // 'hi' and 'x'.repeat(5001) → errors.message
test('company optional, ≤ 100', ...)
test('payload subject by kind', () => {
  expect(buildEnquiryPayload(valid, 'freelance', 'k').subject).toBe('[Freelance] Project enquiry from Asha');
  expect(buildEnquiryPayload(valid, 'job', 'k').subject).toBe('[Job] Job offer from Asha');
});
test('payload carries access_key, from_name, email, company, message, enquiry_type', ...)
test('honeypot filled → reports sent, never calls fetch', ...)
test('posts JSON to WEB3FORMS_URL; {success:true} → sent', ...)
test('network error, non-2xx, or success:false → failed', ...)
test('track is a no-op without window.goatcounter', ...)
test('track calls goatcounter.count({ path: event, title: event, event: true })', ...)
test('track never throws if goatcounter.count throws', ...)
```

- [ ] **Step 2:** Run. Expected: FAIL. Implement. Email check: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` on the trimmed value. `submitEnquiry` re-validates and returns `'failed'` on invalid input. Run. Expected: PASS.
- [ ] **Step 3: Commit** `feat: enquiry validation, submission and analytics`

---

### Task 6: Quick view components

**Files:**
- Create: `src/quickview/{QuickView,Hero,ProjectDossier,Skills,ContactForm,Footer}.tsx`
- Modify: `src/main.tsx` (render `<QuickView profile={profile} projects={projects} />`, where `projects = mergeProjects(snapshot, manualProjects)`)
- Test: `src/quickview/QuickView.test.tsx`, `src/quickview/ContactForm.test.tsx`

**Interfaces:**
- Consumes: `Profile`, `Project`, `mergeProjects` (Tasks 2–4), `validateEnquiry`, `submitEnquiry`, `track`, `WEB3FORMS_URL` (Task 5), `SITE_URL`.
- Produces: `QuickView({ profile, projects }: { profile: Profile; projects: Project[] })`. `ProjectDossier({ project }: { project: Project })`, which renders `<article id={"project-" + slug}>` and is reused in Step 2. `ContactForm({ kind, accessKey, email }: { kind: EnquiryKind; accessKey: string; email: string })`.

Page order: Hero (name, role, intro, photo, **Play the mission** + **Coming soon** badge, and **Hire me for a project** / **Offer me a job** links to `#hire` / `#job`) → Projects (one `ProjectDossier` per project: title, client, "The mission" = need, "The tools", "The result", screenshots, **Visit live site**, GitHub link if `githubUrl`) → Skills → Résumé download → Contact (`<section id="hire">` and `<section id="job">`, each with a `ContactForm` and the fallback email visible) → Footer (links). Use `<main>`, one `<h1>`, and logical headings.

- [ ] **Step 1: Write the failing tests** (render with `renderToString` into `document.body.innerHTML` for the static checks):

```ts
test('one article per project, in order', ...)                 // ids project-rise-academy, project-gicw, project-ifdc, project-sixdigit
test('never mentions One Million', ...)             // /one million/i not in html
test('no GitHub link for gicw; GitHub link for rise-academy', ...)
test('external links open safely', ...)                        // every a[target=_blank] has rel containing "noopener"
test('play button is disabled and says coming soon', ...)      // aria-disabled="true", text "Play the mission", badge "Coming soon", and the exact hero line from Global Constraints
test('images have alt, width, height; only the hero photo is eager', ...)
test('form works without JavaScript', ...)                     // both forms: action=WEB3FORMS_URL method=post, hidden access_key, subject, redirect=SITE_URL+'#thanks', hidden botcheck; and a static <p id="thanks" role="status"> with the exact success message exists
test('no axe violations', async () => { /* set document.documentElement.lang = 'en' and document.title = 'Jatin' first (index.html/buildHead provide them in production); axe.run(document, { rules: { 'color-contrast': { enabled: false } } }) → violations [] */ });
```

`ContactForm.test.tsx` (Testing Library, `submitEnquiry` mocked):

```ts
test('shows field errors and does not send when invalid', ...)
test('sends once on double submit', ...)                       // two rapid submits → submitEnquiry called once; button disabled while sending
test('success shows the exact message and tracks form-sent-<kind>', ...)
test('keeps typed values when sending fails', ...)             // failure message with email; inputs still hold their values
test('status is announced', ...)                               // message lives in an aria-live="polite" region
```

- [ ] **Step 2:** Run `npx vitest run src/quickview`. Expected: FAIL.
- [ ] **Step 3:** Implement the components. `ContactForm` renders a real HTML form with labelled `name`, `email`, `company` (optional) and `message` fields, plus the hidden fields. When hydrated, `onSubmit` calls `preventDefault`, runs `validateEnquiry`, then `submitEnquiry`, then shows the status. For the no-JS path, render a static `<p id="thanks" role="status">` with the exact success message, which CSS hides except under `#thanks:target` (Task 8). No JavaScript reads the hash, so the prerendered and hydrated markup match.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: Quick view page components and contact forms`

---

### Task 7: Prerender, SEO and weight budget

**Files:**
- Create: `src/seo/head.ts`, `src/build/budget.ts`, `src/entry-server.tsx`, `scripts/prerender.ts`, `scripts/check-budget.ts`, `public/404.html`, `public/count.js`
- Modify: `package.json` (`build` script)
- Test: `src/seo/head.test.ts`, `src/build/budget.test.ts`

**Interfaces:**
- Consumes: `QuickView`, `profile`, `projects`, `SITE_URL`.
- Produces: `buildHead(profile: Profile, projects: Project[], siteUrl: string): string` (title, meta description, canonical, Open Graph with `og:image` = `siteUrl + 'og.png'`, Twitter card, JSON-LD with a `Person` plus an `ItemList` of `CreativeWork`, and, only when `analyticsCode` doesn't start with `TODO:`, `<script data-goatcounter="https://{analyticsCode}.goatcounter.com/count" async src="/count.js">`). Also `buildSitemap(siteUrl): string`, `buildRobots(siteUrl): string`, and `measureBudget(distDir: string): { bytes: number; files: string[] }` in `src/build/budget.ts` (sum of gzip sizes of `.html .css .js .woff2` files, recursively; no top-level side effects). `entry-server.tsx` exports `render()`, `head()`, `sitemap()` and `robots()`.

- [ ] **Step 1: Write the failing tests:**

```ts
test('canonical and og:url equal SITE_URL', ...)
test('og:image is SITE_URL + og.png', ...)                       // exactly 'https://jatin3010.github.io/og.png'
test('JSON-LD parses; Person name Jatin, url SITE_URL, 4 CreativeWork items', ...)
test('escapes </script> in JSON-LD', () => {
  const html = buildHead({ ...profile, intro: 'x</script><b>' }, projects, SITE_URL);
  expect(html).not.toContain('</script><b>');                    // "<" written as \u003c inside the JSON-LD
});
test('no analytics script while analyticsCode is a TODO', ...)
test('sitemap lists SITE_URL; robots points to sitemap', ...)
test('measureBudget sums gzip sizes of html/css/js/woff2 only', ...)   // tmp dir with a .webp → ignored
```

- [ ] **Step 2:** Run. Expected: FAIL. Implement `head.ts` (escape HTML attribute values, replace `<` with `\u003c` in the JSON-LD) and `measureBudget`. Run. Expected: PASS.
- [ ] **Step 3:** `scripts/prerender.ts` loads the SSR bundle with a non-literal dynamic import, `await import(pathToFileURL('dist-ssr/entry-server.js').href)` (from `node:url`), so `tsc` doesn't try to resolve a file that only exists after a build, and Windows paths work. It replaces `<!--app-->` and `<!--head-->` in `dist/index.html`. It writes `dist/sitemap.xml` and `dist/robots.txt`, and exits 1 if either marker is missing. `scripts/check-budget.ts` calls `measureBudget('dist')`, prints the KB total and exits 1 when it's over `300 * 1024`. Download `https://gc.zgo.at/count.js` once into `public/count.js`. Set `"build": "vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.ts && node scripts/check-budget.ts"`. `public/404.html` is a self-contained dark page saying "Lost, agent?" with a link to `/`.
- [ ] **Step 4:** Run `npm run build`. Expected: `dist/index.html` contains every project title as static HTML, and the budget line prints ≤ 300 KB. Run `npx vite preview`, open it, and check the page shows with JavaScript disabled in DevTools.
- [ ] **Step 5: Commit** `feat: static prerender, SEO head and weight budget`

---

### Task 8: Dark cinematic styling

**Files:**
- Create: `src/quickview/quickview.css` (imported by `QuickView.tsx`)
- Optional: one self-hosted variable font in `public/fonts/` (≤ 40 KB woff2, OFL licence, `font-display: swap`)

**Interfaces:**
- Consumes: the markup from Task 6. No markup changes beyond class names.

Use the frontend-design skill for this task. The look: deep black, off-white type, one red accent, static film grain (CSS noise overlay with `pointer-events: none`), soft vignette, cinematic large headings. Dossier cards read like case files ("FILE 01", a muted label row, screenshots in a filmstrip). Mobile-first: one column under 768 px. Visible focus outlines. `prefers-reduced-motion` removes all transitions. `#thanks` is hidden unless `#thanks:target`.

- [ ] **Step 1:** Implement the CSS to the Global Constraints colour and contrast rules.
- [ ] **Step 2:** Make the social share image: run `npx vite preview`, then `npx -y playwright screenshot --viewport-size "1200,630" http://localhost:4173 public/og.png` (the hero at 1200×630, ≤ 200 KB). Add `/og.png` to the asset list `check-content` verifies. `buildHead` already points `og:image` at `SITE_URL + 'og.png'`.
- [ ] **Step 3:** Run `npm test && npm run build`. Expected: all pass, and the budget is still ≤ 300 KB.
- [ ] **Step 4:** Run `npx vite preview` and check at 390 px and 1440 px widths. Run Lighthouse against preview (`npx -y lighthouse http://localhost:4173 --quiet --chrome-flags="--headless" --only-categories=performance,accessibility,seo,best-practices`). Expected: Accessibility 100, SEO ≥ 90 locally (canonical points to production), Performance ≥ 95.
- [ ] **Step 5: Commit** `style: dark cinematic Quick view`

---

### Task 9: Deploy pipeline

**Files:**
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: npm scripts `test`, `typecheck`, `check-content`, `build`.

- [ ] **Step 1:** Workflow: on push to `main` and `workflow_dispatch`. Permissions `pages: write`, `id-token: write`, `contents: read`. Concurrency group `pages`. The job runs `actions/checkout`, `actions/setup-node` (node 24, npm cache), then `npm ci`, `npm test`, `npm run typecheck`, `npm run check-content`, `npm run build`, then `actions/upload-pages-artifact` (path `dist`) and `actions/deploy-pages` with `id: deployment`. The job sets `environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }`. Without it, Pages rejects the deploy.
- [ ] **Step 2: Commit** `ci: GitHub Pages deploy with content and budget gates`
- [ ] **Step 3:** **Ask Jatin before running:** `gh repo create jatin3010/jatin3010.github.io --public --source . --remote origin`. Then enable Pages from Actions: `gh api -X POST repos/jatin3010/jatin3010.github.io/pages -f build_type=workflow`.
- [ ] **Step 4:** `git push -u origin main`. Expected: the workflow **fails at `check-content`**, listing the profile `TODO`s. That's correct: nothing deploys with placeholders.

---

### Task 10: Real content and launch

**Files:**
- Modify: `src/data/profile.ts`, `public/resume.pdf`, `public/images/profile.webp`

- [ ] **Step 1:** Get from Jatin:
  - intro (2–3 lines), skills, enquiry email and links
  - photo (converted to webp, ≤ 120 KB) and résumé PDF
  - a **Web3Forms access key** (he signs up at web3forms.com with his enquiry email)
  - a **GoatCounter site code** (he signs up at goatcounter.com)

  He also reviews the drafted project copy from Task 4.
- [ ] **Step 2:** Download GoatCounter's script: `curl -sSfL https://gc.zgo.at/count.js -o public/count.js`. Regenerate `public/og.png` from the preview (same command as Task 8 Step 2) now the real intro and photo are in. Fill them in. Run `npm run check-content && npm test && npm run build`. Expected: all pass.
- [ ] **Step 3: Commit and push** `content: launch profile`. Expected: the Actions run is green and `https://jatin3010.github.io/` returns 200 with all four project titles in the raw HTML (`curl -s https://jatin3010.github.io/ | grep -o 'id="project-' | wc -l` prints 4).
- [ ] **Step 4:** Run Lighthouse on the live URL (mobile). Expected: the Global Constraints scores. Send one test enquiry of each kind. Expected: both arrive with the `[Freelance]` / `[Job]` subjects, and GoatCounter shows `form-sent-freelance` and `form-sent-job`.
- [ ] **Step 5:** Turn off the brainstorm mockup server.

---

## Roadmap after Step 1 (each gets its own detailed plan when it starts)

**Step 2: the game on laptops and desktops** (spec §5.2–§5.5, §6, §7, §8 game rows)
1. **Asset search (first, can overlap Step 1):** find free, licence-checked rigged characters, the animation set from spec §6.7 and venue props, and log them in `ASSETS.md`. Result: a go/adjust decision on the visual bar.
2. **Game shell:** a lazy-loaded game entry from "Play the mission", the loading + briefing screen (skippable), mission select (01 playable, 02/03 *Coming soon*), pause and settings (quality, mute, camera, reduced motion), and a HUD with Quick view / Hire me.
3. **Rules engine (pure TypeScript, test-first):** role access, who notices whom, the 5-second "?" ring, breaking line of sight or changing disguise, the "!" compromise and area checkpoint restart, mission state (Files 0/2), and analytics events.
4. **Grey-box level:** the Couture Night venue areas, collisions, navigation mesh, checkpoints, file spots and patrol routes, playable with placeholder capsules.
5. **Player and cameras:** Immersive (WASD + mouse) and Tactical (click-to-move), with V to switch.
6. **People:** patrols, vision cones, "?" / "!" indicators, knockout → hide → wear-outfit interactions with animations, and the switchable branding layer (off).
7. **Art pass:** cinematic lighting and post effects, compressed models and textures, streaming by area, high/low quality tiers, and the 35 MB / 12 MB budgets.
8. **Files and ending:** the in-game dossier (reusing `ProjectDossier`), the VIP room ending with your profile and the two contact forms.
9. **Finish:** sound, hints, Credits, accessibility settings, a 5-minute playtest, performance on your laptop, and release ("Play" goes live on desktop; phones see "Best played on a computer").

**Step 3: phones and tablets:** Tactical tap-to-move as the default, an on-screen joystick for Immersive, phone tuning of the low tier, real-device testing, then the game opens on every device.
