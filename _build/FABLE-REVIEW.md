# Fable review of `astra-bold`

Reviewed at `5f5076c`, all 26 pages, at 1440px and 390px, next to the live `static-site` version. Part 1 was written before any code. Part 2 (what I built, every copy change, where the one link lives) follows it.

## Part 1 — Critique

### Verdict

A good pass with one self-inflicted wound. Astra gave the site a real point of view, and the 24 sub-pages are better than the live site by a clear margin. The homepage is the weakest page of the set, and it is the one that matters most. The renamed call-to-action buttons are the single change I would call a mistake.

### What Astra gets right — keep

- **The field-guide vocabulary.** A rust rule and a mono kicker, one large tightly set Geist headline, ink stages for the art, pearl for reading. It is distinctive, it uses only what the brand already had, and it reads as the same product as the app.
- **The sub-page hero.** Copy on pearl at the left, an ink stage at the right holding one labelled sample and Scout. Platform and channel pages now open the same way, so a visitor learns the layout once.
- **"Sample workspace" on every mockup.** This is the brand trait made visible. The label was missing from a dozen examples on the live site.
- **The channel pages.** Type, connection and "who sells here" in one strip, then steps, then the reference material. The rewritten headlines are shorter and say what the page is for.
- **Help, security and legal.** Dark mastheads, a collapsible contents column, and plain sections. Security's "No certifications. No audit badges. Said plainly." is the most on-brand moment on the site.
- **The engineering.** Reduced motion is honoured, focus rings are visible on both ink and pearl, and the mobile audit is clean on every page and device (the only hits are kicker labels under 16px, which are labels and not body copy).

### What hurts conversion or clarity for a first-time visitor

1. **The buttons read like help articles.** "How to start a trial" and "How to sign in" tell a visitor that starting is complicated. The rename is also uneven: home and pricing say "How to start a trial", while platform, channel and help pages still say "Start free trial" and "Start your 14-day free trial". Same link, two promises.
2. **The homepage never asks for the trial until the visitor has scrolled past six sections.** The hero offers "Book a demo" and "See how it works". For a $49 to $399 self-serve app with a 14-day free trial and no card, the trial is the offer, and it is missing from the first screen and from the header.
3. **"Platform" in the header leads nowhere useful.** On every page it jumps to the four-step "How Scout works" section on the homepage. That section links to none of the five platform pages. Feed Management and the Rules Engine can only be found in the footer.
4. **The home pricing strip and the pricing page disagree.** Home sends Scale to "Talk to sales"; the pricing page offers Scale a self-serve trial. Starter is "For growing catalogs" on one and "For a catalog finding its first channels." on the other.
5. **On phones the plans are out of order.** Growth is moved to the top, so the prices read $149, $49, $399. A price ladder that is not in order makes people re-read it.
6. **The homepage shows five destinations under "Every destination."** Scout publishes to ten. The row names Google, Meta, Amazon, Walmart and TikTok, then repeats the same five as a column of chips beside the dashboard.

### Page by page

**Home**
- The hero is handsome but it is a picture of the mascot with three small cards. The product itself first appears one screen down, at 780px wide, with a detached "Catalog overview" search bar under it that looks like a broken control.
- The dashboard, the repeated channel chips and the toolbar are three loose objects. They should be one framed product view at reading size.
- Diagnostics, Price and Conversion each use a different bullet style (icon tiles, green ticks, green ticks plus a shield note). They are three chapters of one story and should look like it.
- "Connect your Shopify store; Sync the catalog" and the other three step titles carry a semicolon and a line break from the original export. They read as two fragments.
- The "Ten channels" section works. The arched photo of Scout beside the command center is the best composition on the page.

**Pricing**
- The three cards align well and Growth has the right amount of contrast. Keep.
- The billing terms sit in a floating paragraph beside the headline. The four facts a buyer checks (trial length, card, who bills, how it is metered) deserve to be scannable, and they are already written on the homepage.
- "Price and conversion intelligence are included with Growth and Scale." is the most important sentence on the page for choosing a plan, and it is a grey footnote.
- Phone order, as above.

**Platform (five pages)**
- Strongest family. The "loop" strip (Diagnostics names the field, Rules Engine fixes it, Feed Management republishes it, Conversion Intelligence says whether it mattered) is the clearest explanation of the product anywhere on the site, and it is hidden at the bottom of four pages. It should be on the homepage.
- Hero actions vary: Feed Management leads with "Start free trial", Diagnostics hides it as a text link, Price and Rules omit it.
- On phones every mockup shrinks to fit, so the text inside is about 5px. Acceptable as an illustration. See "left alone" in Part 2.

**Channels (index and ten pages)**
- The index is clear. The ten pages are consistent to the point of being interchangeable, which is right for reference pages.
- The kicker in each channel hero picks up a stray outline box beside the channel mark.

**Help, security, legal, demo, contact**
- Solid. No trial action in the header means a reader who finishes "What the trial includes" has to scroll to the footer band to act on it.

### My direction: evidence first

Scout's defining trait is that it never shows a number it can't stand behind. The site should behave the same way: make the claim, then put the proof next to it at a size you can read.

- **Ask for the trial, plainly, everywhere.** Restore the three original labels. Put "Start free trial" in the header and the hero, with demo as the second action. One constant in the build owns the link.
- **Lead with the product.** The dashboard moves up to straddle the hero's edge at full width, framed and labelled, so the first scroll lands on the app instead of a caption.
- **Show all ten.** A ledger of the ten destinations, each linking to its page, replaces the five logos and the duplicate chips.
- **Give "Platform" a destination.** A menu of the five platform pages in the header, and the loop on the homepage where the anchor lands.
- **Facts as a strip.** The checkable terms (14-day free trial, no card required, billed through Shopify, read-only access) appear as one mono line wherever a button asks for commitment. No new claims, only the ones already on the site, placed where the decision is made.
- **Keep everything else.** The sub-page system, the art, the samples and their data, the type and the palette are Astra's and the brand's, and they stay.

---

## Part 2 — What I built

Branch `fable-enhance`, on top of `astra-bold` at `5f5076c`. Palette, fonts, logo, mascot art and every sample value are as Astra left them. No image, font, library or asset was added. `sitemap.xml` and `robots.txt` are untouched.

### Where the one trial and sign-in link lives

**`_build/site.mjs`, the line `export const START_URL = 'help/#install';`**

Every "Start free trial", "Start your 14-day free trial" and "Sign in" link on the 26 pages carries `data-cta="trial"` or `data-cta="signin"`. `node _build/responsive.mjs` writes their `href` from that constant, relative to each page. When the Shopify App Store listing is live, change that one line to the listing's `https://` address and run the build. `--check` fails if any of those links is edited by hand.

### What changed, and why

**All 26 pages**
- The three original labels are back: "Sign in", "Start free trial", "Start your 14-day free trial". Counts match the live site (52, 7 and 21) before the new header buttons are added.
- Header actions run in order of commitment: Sign in, Book a demo (outlined), Start free trial (solid rust). The trial is now one click from every page, including help, security and legal.
- "Platform" opens a menu of the five platform pages on hover and on keyboard focus. Its own link still goes to the homepage, where it now lands on a platform index.
- The phone and tablet menu lists the five platform pages under Platform and ends with both actions. On phones the header button is the trial.

**Home**
- The hero leads with Start free trial, then Book a demo, then the three trial terms in one line.
- The sample dashboard rises into the hero and is shown at 1.5× so its numbers can be read. The repeated channel chips and the detached toolbar strip are gone (the toolbar held no data, and its rust "Add product" button looked like a real action).
- "One catalog. Every destination." is now followed by a ledger of all ten destinations, each with its mark, its type and a link to its page.
- A five-part platform index sits where the header's Platform link lands. Each part shows that page's own headline.
- The four step titles are one title and one supporting line.
- The home pricing strip states its terms once instead of three times, and Scale offers the same trial as the pricing page.
- Ticks in the copy use rust and ember. Green stays inside the samples, where it means "healthy".

**Pricing**
- The four billing facts are one ruled line between the headline and the plans.
- "Price and conversion intelligence are included with Growth and Scale." is marked with a rust rule and set in ink at 18px.
- Plans stay in price order on phones (Astra moved Growth to the top).

**Channels (ten pages)**
- Each hero gets Start free trial and Book a demo. These are likely landing pages from search and had no action above the fold.
- The stray outline around the hero kicker is removed.

**Build and QA**
- `_build/site.mjs` (new) and a fourth step in `responsive.mjs` for the `data-cta` links.
- `_build/qa/shots.mjs` (new) saves the review screenshots; `audit-pages.mjs` is the page list it shares with `audit.mjs`.

### Every copy change

"Restored" means the wording is the live site's again.

**Navigation, all 26 pages**

| Location | Astra | Now |
| --- | --- | --- |
| Header | How to sign in | Sign in (restored) |
| Phone menu | How to sign in | Sign in (restored) |
| Header | — | Start free trial (added button) |
| Header, Platform menu | — | Feed Management · Diagnostics · Rules Engine · Price Intelligence · Conversion Intelligence (page names) |
| Phone menu, under Platform | — | The same five page names |
| Phone menu, last row | — | Book a demo · Start free trial |

**Home**

| Location | Astra | Now |
| --- | --- | --- |
| Opening actions | Book a demo → · See how it works | Start free trial · Book a demo → ("See how it works" removed) |
| Under the opening actions | — | 14-day free trial · No card required · Billed monthly through Shopify (all three already on the page, in the pricing section) |
| Destination row | Google · Meta · Amazon · Walmart · TikTok | Removed. Replaced by the ledger below. |
| Chips beside the dashboard | Google · Meta · Amazon · Walmart · TikTok | Removed (duplicate) |
| Toolbar under the dashboard | Catalog overview · All products across all channels · Filters · Search products · Add product | Removed |
| Destination ledger | — | Google Shopping, Google Ads, Microsoft Bing, Meta, TikTok, Pinterest, Snapchat (each "Feed channel"); Amazon, Walmart, eBay (each "Marketplace"). Names and types are the channel directory's. |
| Destination ledger, link | — | Explore channels → (same label as the link in "Ten channels") |
| Platform index, label | — | Platform |
| Platform index, Feed Management | — | One catalog. Every feed under control. (that page's headline) |
| Platform index, Diagnostics | — | Every rejection. One vocabulary. (that page's headline) |
| Platform index, Rules Engine | — | Rules run top to bottom. (that page's headline) |
| Platform index, Price Intelligence | — | See how your price compares. (that page's headline) |
| Platform index, Conversion Intelligence | — | Know which products to fix first. (that page's headline) |
| Step 1 title | Connect your Shopify store; Sync the catalog | Connect your Shopify store / Sync the catalog (semicolon removed) |
| Step 2 title | Prepare and validate feeds; Preflight channel requirements | Prepare and validate feeds / Preflight channel requirements |
| Step 3 title | Publish to destinations; Collect and normalize diagnostics | Publish to destinations / Collect and normalize diagnostics |
| Step 4 title | Review recommendations; Keep feeds current | Review recommendations / Keep feeds current |
| Pricing strip, line under the intro | Billed monthly through Shopify · No card required | Removed here. Both facts are in the line under the plans. |
| Pricing strip, line under the plans | 14-day free trial · No card required · Shopify billing · Metered by SKU count | 14-day free trial · No card required · Billed monthly through Shopify · Metered by SKU count |
| Starter action | How to start a trial | Start free trial (restored) |
| Growth action | How to start a trial | Start free trial (restored) |
| Scale action | Talk to sales | Start free trial (matches the pricing page, where Scale is self-serve) |
| Closing action | How to start your 14-day trial | Start your 14-day free trial (restored) |

**Pricing**

| Location | Astra | Now |
| --- | --- | --- |
| Beside the headline | Billed monthly through Shopify · No card required to start | Moved into the line below |
| Line above the plans | — | 14-day free trial · No card required to start · Billed monthly through Shopify · Metered by SKU count ("Metered by SKU count" is from the homepage) |
| Starter, Growth, Scale actions | How to start a trial | Start free trial (restored) |
| Closing action | How to start your 14-day trial | Start your 14-day free trial (restored) |

**Channels, ten detail pages**

| Location | Astra | Now |
| --- | --- | --- |
| Hero, under the introduction | — | Start free trial · Book a demo → |

No wording changed on the channel directory, the five platform pages, help, security, demo, contact or the four legal pages, other than the navigation above. Page titles, descriptions, Open Graph tags and structured data are unchanged.

### Link decisions

- **Every trial button now goes to `START_URL`.** On `astra-bold`, the closing "Start your 14-day free trial" on 19 sub-pages, the hero "Start free trial" on three platform pages and "Or start a 14-day free trial now" on the demo page went to `/pricing/`. They now go where the home and pricing buttons go, so the one-line switch to the App Store covers all of them. If you would rather keep the pricing detour, remove `data-cta` from those links and set their `href` back to `pricing/`.
- **Home, Scale:** was `/demo/` ("Talk to sales"), now `START_URL`.
- **Home anchors:** `#platform` is the new platform index. "How Scout works" is now `#how`. Nothing else on the site linked to it by its old id except the header's Platform link, which is the reason for the change.
- **Sign in** uses the same constant, because Scout opens inside the Shopify admin and has no login page of its own. `CTA_LINKS` in `site.mjs` has a separate `signin` entry if that ever changes.

### Checks run on the finished branch

- `node _build/responsive.mjs --check`: 26 pages, 0 out of date.
- The repo's own audit (`_build/qa/audit.mjs` logic, run in Chrome), all 26 pages on iPhone 12 (390px), iPhone SE (375px), Galaxy S8 (360px), iPad (768px) and 1440px desktop, 130 runs: no horizontal scroll, nothing past the viewport edge, no clipped or overlapping text, no tap target under 44px, no form field under 16px, and the menu opens and closes on every page. The only hits are the same 25 mono kicker labels under 16px that `astra-bold` has (home, security, three legal pages). I did not add any.
- axe-core, WCAG 2.0 A/AA and 2.1 AA rules, all 26 pages at 1440px and 390px: no violations. Text over gradients, which axe cannot score, was checked by hand: the lowest new pairing is the ledger's type label at 5.5:1.
- Keyboard: the Platform menu opens on focus and its links take the visible focus ring. With `prefers-reduced-motion` set, no element transitions or animates.
- 1,805 internal links, image sources and anchors: all resolve.
- Every number in every page body compared with `astra-bold`: the only difference is "14-day" appearing once more on home and once more on pricing. The 24 fitted sample mockups are text-identical and every "Sample workspace" label is still in place.
- I ran these in Chrome, not WebKit: this workspace has no WebKit build. The WebKit run from the README is worth doing once on the dev box.

### Considered and left alone

- **Mockups on phones.** They still shrink to fit, so the text inside is small. The honest alternatives are a sideways-scrolling frame (reads as cut off) or redrawing each sample for a phone (changes the samples). Both break a rule in the brief.
- **Plan descriptions differ between home and pricing** ("For growing catalogs" against "For a catalog finding its first channels."). Choosing one is a positioning decision, not a tightening.
- **Platform hero actions** still vary from page to page. With the trial in the header on every page I left Astra's in-page actions as they are.
- **Rust on the second half of section headlines.** I considered restraining it to one phrase per page. It is consistent with the sub-page heroes, so I kept it.
- **Kicker labels under 16px.** They are labels in mono capitals, by design, on both branches.
- **The placeholders Astra flagged in the cookie and privacy pages** (cookie names, session lifetime, server logs). They still need verified facts from you.
- **The install section of the help page** is where every trial button lands today. It says to install from the Shopify App Store, which is not live. That sentence is yours to change, or it resolves itself when `START_URL` moves.
