# `_build/` — the responsive layer's source

**Where the live site comes from.** `meerkatscout.com` is served by GitHub Pages straight from the files on the
`static-site` branch (legacy Pages build: no Actions workflow, no build step; Jekyll copies the HTML through
untouched and skips folders starting with `_`, so nothing in here is published).

Those 26 `index.html` pages were **not** generated from `master` (the Next.js version). They were exported once,
on 2026-09-06, by scripts that run inside the design workspace, not in Node (`build-home.js`, `build-pages.js`,
`config.json`, …; a reference copy is in `~/meerkat-static/release/build/` on the dev box). The export was copied
into this branch by hand (commit 832af47), and the branch has been edited directly since (clean URLs, favicons,
the Diagnostics "Show all" fix). Nothing in this repo regenerates the page content, so **the HTML on this branch is
the source of truth for content**.

The one generated part that lives here is the **responsive layer**: every page carries an inlined
`<style id="ms-responsive">`, a responsive runtime `<script>`, and hook attributes (`data-g`, `data-m`). Those come
from this folder. The build also owns the `href` of every `data-cta` link (see `site.mjs`); a hand-edited one is
put back on the next run and fails `--check`. Edit the files here, never inside an `index.html`, then regenerate:

```bash
node _build/responsive.mjs          # rewrite the pages that are out of date
node _build/responsive.mjs --check  # CI-style check: exit 1 if any page doesn't match its sources
```

| File | What it is |
|---|---|
| `responsive.mjs` | The build step. Re-derives the `data-g` grid hooks, sets the `data-m` mobile hooks, inlines the CSS + JS below, and points every `data-cta` link at the address in `site.mjs`. Hooks are attributes only. CSS from this folder also styles desktop layouts. |
| `site.mjs` | **The one place the trial and sign-in buttons get their link** (`START_URL`). Every "Start free trial", "Start your 14-day free trial" and "Sign in" link carries `data-cta="trial"` or `data-cta="signin"`; the build writes their `href`. To switch to the Shopify App Store listing, change that one line and regenerate. |
| `field-guide.css` | Site-wide color, type, navigation and closing banners. Scout’s artwork fits the height of wide banners and moves below the text on phones. Loaded first. |
| `plans.css` | Shared plan cards on home and pricing. |
| `platform.css`, `channels.css` | Styles shared by pages in each directory. |
| `workspace-rings.css`, `workspace-rings.js` | All five platform and ten channel previews. The lights move while the example is in view and pause offscreen or in a hidden tab. Escape stops the lights. Reduced motion and no JavaScript keep them still. |
| `pages/channels-google-ads.css` | The Google Ads hero uses a responsive sample search result, the teddy bear in `assets/honey-teddy.webp` and a separate Scout to Merchant Center feed card. |
| `forms.css`, `reference.css` | Styles shared by demo and contact, and by help, security and the four legal pages, respectively. |
| `rwd-pages.css` | Shared responsive CSS for all 25 sub-pages. |
| `pages/<slug>.css`, `pages/<slug>.js` | Optional additions for individual sub-pages. The build appends them to `rwd-pages.css` and `rwd.js` on the matching page only. Replace slashes in the route with hyphens. |
| `platform-film.js` | Feed Management, Diagnostics and Conversion Intelligence share playback logic. Each opens on a WebP in `assets/scout/` and plays the MP4 once, silently. Feed Management and Diagnostics return to the opening still. Conversion Intelligence holds the final frame of Scout looking at the viewer. Highlights follow the video clock. Reduced motion skips the download. Data Saver and 2G keep the still. |
| `skip-film.js` | Scout videos play once without on-screen controls. Escape skips an active clip to its closing pose. When the mobile menu is open, Escape closes the menu. |
| `pages/platform-feed-management.css` | Scout points down the feed schedule. On phones the photos move beside the count so the three channel rows fit under Scout. Playback waits for the schedule to come into view. |
| `pages/platform-diagnostics.css` | Scout looks from the error to its name and then to the field to fix. |
| `pages/platform-conversion-intelligence.css` | Scout looks from the missing GTIN to the store activity and then back at the viewer for “Review first”. The opening image’s `data-ending` points to a WebP of the last frame, loaded only after playback begins so the pose survives scrolling offscreen. The product photo moves beside the title on phones. |
| `home-responsive.css` | Homepage layouts, including the original `data-r` hooks, catalog and workspace. |
| `home-hero.css`, `home-hero.js` | Homepage hero layout and playback. After the first paint Scout plays once when visible. The card follows the video clock. Data Saver and 2G keep the still. The hero always links to `#platform`. Reduced motion keeps the still. The H.264 compatibility file contains color and matte side by side for browsers that discard native video transparency. |
| `home-price.css`, `home-price.js` | Homepage Price Intelligence. The recommendation uses the full card width on phones. The charts animate on entry and the portrait loads `assets/scout/price-greeting.mp4` once in view. The clip opens with the binoculars scene from `scout-price-hero.webp`, then shows Scout in the forest from `img-04.webp` before returning to the still. Reduced motion keeps the whole section static. |
| `home-conversion.css`, `home-conversion.js` | The homepage opportunity queue at `#opportunity-queue` opens with the first product selected. Each product in `index.html` is followed by its recommendation and source details. Desktop keeps one recommendation visible in the side panel. On phones the active row can collapse. With JavaScript disabled all recommendations are readable. |
| `home-watch.css`, `home-watch.js` | Homepage channel scan at `#channels`. `assets/scout/channel-watch.mp4` plays once in view over `img-15.webp`. Its two moving reflections are part of the silent video. Each mark occupies 18 frames at 24 fps in dashboard order, so changing that order requires updating the movie. The viewfinder and row highlight follow video time. Selecting a channel stops playback, reflects the selected mark on the still and updates the detail and guide. Reduced motion keeps the still. Without JavaScript all ten links go directly to their guides. |
| `interaction.css` | Shared keyboard focus, pointer hover and reduced-motion styles, appended after each page's layout rules. |
| `rwd.js` / `rwd-home.js` | Responsive runtime: zoom-to-fit for fixed-width mockups (`[data-fit]`), the 1152–1439px zoom, the mobile menu toggle, and the initial state of the contents disclosure on narrow screens. |
| `qa/audit.mjs` | The QA run: WebKit, iPhone 12 / iPhone SE / Galaxy S8 / iPad / 1440 desktop, full-page screenshots and measurements. |
| `qa/shots.mjs` | Review screenshots only: every page, full length, at 1440px and on an iPhone 12, as `<out>/desktop/<page>.png` and `<out>/iphone/<page>.png`. `qa/audit-pages.mjs` is the page list both scripts share. |

`responsive.mjs` only rewrites `index.html` files; it never touches `robots.txt` or `sitemap.xml` at the root. Those
are hand-maintained: `sitemap.xml` lists every page by its `<link rel="canonical">` URL, so add new pages to it and
bump `<lastmod>` when content changes.

Ranges: ≥1440 the design as drawn · 1152–1439 the whole page zooms to fit · 768–1151 tablet reflow · ≤767 phone.

**If the design is ever re-exported** from the design workspace, the export overwrites every page, including the
hand edits listed above. Re-apply them, then run `node _build/responsive.mjs` so the pages pick up this folder's CSS
and hooks. The design workspace's `build-pages.js` still has the grid-classifier bug that `responsive.mjs` works
around (an `else` attached to the wrong `if`, which tagged almost every grid `data-g="4"`). Re-running
`responsive.mjs` corrects the hooks either way.

## Running the QA audit

```bash
mkdir -p /tmp/qa && cd /tmp/qa && npm i playwright@1.63 && npx playwright install webkit
python3 -m http.server 3300 --directory ~/meerkat-site-new &   # serve the branch
node ~/meerkat-site-new/_build/qa/audit.mjs http://127.0.0.1:3300/ /tmp/qa/shots   # add --no-shots to skip screenshots
node ~/meerkat-site-new/_build/qa/shots.mjs http://127.0.0.1:3300/ /tmp/qa/review  # desktop/ and iphone/ review shots
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/queue.cjs http://127.0.0.1:3300/  # default recommendation, product selection, evidence and keyboard controls
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/workspaces.cjs http://127.0.0.1:3300/  # ring sizing, persistent motion, reduced motion and Google Ads sample
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/platform.cjs http://127.0.0.1:3300/  # hero link, platform destinations and static fallback
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/watch.cjs http://127.0.0.1:3300/  # scan, selection, guide links and reduced motion
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/diagnostics.cjs http://127.0.0.1:3300/  # cues, return to the still and static fallbacks
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/feed-management.cjs http://127.0.0.1:3300/  # schedule visibility, cue order and static fallbacks
NODE_PATH=/tmp/qa/node_modules node ~/meerkat-site-new/_build/qa/conversion-intelligence.cjs http://127.0.0.1:3300/  # cue visibility, sample data, still and link to the example
```

On the WSL dev box WebKit needs extra system libraries and there is no sudo. Unpack the `.deb`s with `dpkg-deb -x`
into a folder, pass that folder as `PW_EXTRA_LD` (the MiniBrowser wrapper in `~/.cache/ms-playwright/webkit-*/`
appends it to `LD_LIBRARY_PATH`), and set `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`. For HTTPS (auditing the
live site), also unpack `glib-networking` and point `GIO_EXTRA_MODULES` at the folder holding `libgiognutls.so`;
without it, WebKit fails with "TLS support is not available".

Per page and device, the audit checks:
- horizontal scroll: `scrollWidth <= innerWidth`
- content cut off at the edge, even where `overflow-x:clip` hides the scrollbar
- text clipped by its container
- long copy squeezed into a sliver
- overlapping text and images
- tap targets under 44px, found by hit-testing so expanded hit areas count
- body copy under 16px
- form fields under 16px, which make iOS Safari zoom the page on focus
- words glued together by a hidden `<br>`
- the menu opening and closing by tap
