# SPEC: Personal website

## 1. Purpose and audience
- Audience: friends and family.
- Goal: share ideas and small games in a calm, restrained style.
- Language: German. Set `<html lang="de">` and write all visible text in German.

## 2. Content and sections
- **Home / intro** (`index.html`): friendly greeting, short teaser, links to the other sections.
- **Spielecke / fun area** (`spielecke.html`): the main area. Several small JavaScript toys, each a self-contained widget on the page. Current set: dice game (3 dice rolled one after another, result shown after the last die, win on three of a kind), click game (3-2-1 countdown, separate Start and Click buttons), reaction-time test, memory game (3x3 grid, numbers 1-9 shown briefly, then clicked in order), like button with a counter saved in `localStorage`. Easy to add more later.
- **Über mich / about me** (`ueber-mich.html`): short, informal intro, with an optional photo (relative path, with alt text).
- Shared header/navigation and footer on every page.
- Not included: a blog. "Writing / blog" was ticked in the first interview round but not selected as a section in the second. It is out of scope for v1. The fun area and the about page can hold short thoughts.

## 3. Design
- Look: calm and restrained. Neutral light-grey/white palette with a single muted blue accent, small corner radius, thin borders, no emojis in headings, minimal animation.
- Single theme only: no dark mode, no theme toggle.
- Fonts: system font stack only (no external fonts). Use `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`; no rounded or comic-style fonts.
- Responsive: mobile-first, flexible layout (flexbox/grid), readable on phones.
- Accessibility: sufficient colour contrast, semantic HTML, keyboard-usable controls, `prefers-reduced-motion` respected for animations.

## 4. Must not be on the site
- No personal contact details (no address, phone number or email).
- No external fonts or CDNs: everything is served from this folder.
- No trackers or third-party scripts (follows from the above and the plain-tech approach).

## 5. Technical approach
- Plain HTML, CSS and JavaScript only. No frameworks, no build step.
- Files, all in the repo root (hosted on GitHub Pages; the repo is `Nicolas-Wenk.github.io`):
  - `index.html` (start page), `spielecke.html`, `ueber-mich.html`
  - `css/style.css`: shared styles, with CSS custom properties for the palette
  - `js/toys.js`: one function per toy, initialised on the fun page
  - `images/`: any photos
- All links and image references use relative paths (per `CLAUDE.md`), e.g. `css/style.css` or `ueber-mich.html`. Never use absolute `/…` paths or full URLs.
- JavaScript: vanilla, no dependencies. Each toy is isolated so one failing toy cannot break the others.
- Work directly on `main`; commit only when asked.

## 6. Out of scope for v1
Blog, contact form, analytics, dark mode, multilingual support, CMS.

## 7. Open points to confirm before building
- Blog: confirm it is really out of scope.
- Exact list of toys.
- Whether to include a photo on the about page.

- **Guestbook** (`index.html`, `js/guestbook.js`): visitors add name + message; all entries are shown (rendered with `textContent`). Stored in Supabase table `guestbook` via the REST API with the publishable key. Row Level Security and grants allow only select and insert for `anon`.
