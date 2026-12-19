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
