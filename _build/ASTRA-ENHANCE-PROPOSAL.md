# Meerkat Scout enhancement proposal

Keep Fable’s field-guide typography, warm pearl pages, ink stages and honest sample labels. Give Scout one clear job on the first screen. Let him show a merchant how a single Shopify product becomes a useful feed. Before inviting people to try it, make sure every invitation leads somewhere they can actually go.

Reviewed all 26 pages of `fable-enhance` at `297c08c` in Chromium at 1440, 768 and 390 CSS pixels, then inspected the six owner-approved cutouts from `11008d8`. The 78 layouts fit the viewport, but some content becomes unreadable within it. No live forms were submitted. This is a proposal only.

Effort estimates cover implementation and verification. **S** is a local change, **M** spans components or pages, and **L** involves a shared pattern or service. Risk describes what could go wrong when making the change.

## Before inviting visitors

### 1. Give trial and sign-in links honest destinations

**M · High risk · Owner decision needed on prelaunch access, demo availability and the eventual listing URL.**

Across desktop and mobile markup, 95 trial links and 52 sign-in links lead to Help §1. Its first instruction sends visitors to an unpublished Shopify App Store listing. A merchant can follow every direction and still get stuck.

Until the listing is live, say so at the top of `help/#install`. Lead with **Request a demo** once item 2 works, with **See how it works** as the self-guided path. Remove invitations to start immediately. Give installed merchants separate Shopify admin instructions if they have access. Align Demo step 3, its FAQ and Terms §1 with the actual launch state. At launch, set the verified listing in `_build/site.mjs` and check `CTA_LINKS.signin` independently.

### 2. Confirm requests only when they arrive

**L · High risk · Owner to confirm inboxes, delivery service, verification credentials and response times.**

Demo and Contact have empty submission endpoints and a public reCAPTCHA test key. Demo can hide the form and say “You’re on the list” when it has only opened an email draft. A visitor who closes the draft may wait for a reply that cannot come.

First make the fallback explicit with **Open email draft**, a copyable address and a reminder to send. Keep the entered details visible, including when verification fails or there is no mail app. For direct submission, verify the production challenge on the server and wait for a successful receipt before confirming. A received request still needs a meeting time.

### 3. Replace policy placeholders with verified facts

**M · High risk · Owner and legal reviewer to supply or confirm the facts.**

Cookie Preferences §§3–5 needs the session and CSRF cookie names, session lifetime and hosting log details. Privacy §10 needs the same verified logging and retention information. Check the third-party cookie statement against what reCAPTCHA actually loads on Demo and Contact.

GDPR §§9–10 promises a named list in Privacy and a data processing agreement in Terms. Privacy §5 still describes some providers by category, and the agreement is hard to locate in Terms. Link to the exact approved documents or correct the references. A merchant assessing access to store data should be able to verify each statement.

### 4. Restore the Rules Engine explanation on tablets

**S · Low risk · No owner facts needed.**

At 768px the “One bad row applies nothing” grid gives the explanation **0px** and the CSV **628px**. The words spill into the sample. It still fails at 820px. Stack the explanation, “Sample workspace” caption and CSV in reading order through 1023px. Reset the forced grid positions in `_build/platform.css`. Test 767, 768, 820, 900 and 1024px and flag zero-width text columns in QA. Checking for page overflow alone missed this.

## Make the product clear on the first visit

### 5. Let Scout show how one product becomes a feed

**M · Medium risk · Owner to choose the hero direction. All example values already exist.**

Keep **Every product. Ready for every channel.** Name Shopify in the first sentence. Today the first mention is about billing. Suggested opening copy reads “Turn your Shopify catalog into feeds for ten channels. See what needs fixing before you publish.”

Replace the folded-arms portrait and floating status cards in the opening composition with the approved pointing Scout and one legible example. Keep the full dashboard just below. The hero currently puts “Missing GTIN” beside “Approved” for the same SKU without showing the intervening work. Diagnostics says that missing value can require the merchant’s input.

**Sample workspace**

| Shopify catalog | Scout applies your rules | Google Shopping feed |
| --- | --- | --- |
| Court Shoe 2 · `NL-CS2-BLK-10` | Vendor → brand · Variant option → color | Brand **Northline** · Color **Black** |

Use the existing shoe image and the Rules Engine example. Link **Follow one product** to the full walkthrough, including its skipped rule and warning. Keep the Shopify source visibly intact.

Place the existing channel marks **at the destinations** under the example. Label them **Google Ads** (via Merchant Center), **Meta** (Facebook and Instagram) and **TikTok**, followed by **All ten channels**. This shows where prepared feeds go without implying campaign management, customer endorsements or guaranteed approvals. Keep the existing ten-channel directory below. On phones, stack the product, mapped fields and destinations as live text. The story should work in a still frame.

### 6. Make the sample workspaces readable on phones

**L · Medium risk · No owner facts needed. Start with the homepage dashboard.**

At 390px the 780px dashboard fits into 350px. “Total SKUs” renders at about 4px and “12,847” at 6.7px. Preserve the desktop overview. On phones show the same key figures in readable labelled rows and offer **View sample details** for the complete breakdown in normal page flow. Keep “Sample workspace” attached to both views.

Use the same underlying values for both presentations. Avoid duplicate screen reader output. Check all 24 fitted examples for legibility, beginning with Home and the five Platform pages. Visitors should be able to read a value, identify its label and compare it without pinch zoom.

### 7. Keep labels with their values when tables stack

**M · Low risk · No owner facts needed.**

At 768 and 390px, Google Shopping loses “Google said”, “Scout says”, “Items” and “Field”. Diagnostics loses the channel heading above its checkmarks and crosses. Each record should repeat its own labels, including which channel reported an issue. Follow the labelled mobile rows on Conversion Intelligence. Check the Rules Engine verb examples and the other channel tables for the same loss of context.

### 8. Help merchants arriving directly on a channel page

**S · Low risk · No owner facts needed.**

Name Shopify once near the top of each of the ten channel pages. Give the Channels directory’s two opening definitions jump links to their respective lists. At 390px the marketplace list starts roughly 2,390px down the page. A merchant looking for eBay should be able to skip directly there.

On Google Ads, remove “approved” from “current, approved, and preflighted”. Keep the distinction already explained on Google Shopping and in Terms. Scout prepares and checks the feed. Merchant Center decides approval.

## Help visitors compare and take the next step

### 9. Make plan differences explicit everywhere

**M · Medium risk · Owner to confirm plan wording and what each sync interval measures.**

Use the existing short Home descriptions on both Home and Pricing. Starter gets “For growing catalogs”, Growth gets “For established multi-channel operations” and Scale gets “For high-volume catalogs”. Starter and Scale currently change positioning between pages. Growth differs only in punctuation.

On Pricing, give Starter’s dash icons an explicit “Not included” equivalent. Put “Included with Growth and Scale” near the first explanation of Price Intelligence and Conversion Intelligence, linked to the comparison. Clarify which operation is daily or hourly on Pricing, which changes arrive through Shopify webhooks in Help §3, and which runs use the Feed Management publishing schedule. A shopper needs to know what paying more changes.

### 10. Keep Growth prominent and repair the Pricing close

**S · Low risk · No owner facts needed.**

The brighter button on Home and Pricing is intentional in the current palette. Ink on ember (`#F58B52`) gives about 7.5∶1 contrast. Keeping ink text on the deeper rust would drop it to about 2.9∶1. Keep ember on the dark Growth card and rust on light surfaces. Keep plans in price order.

The Pricing closing band shows only a sliver of Scout at 768px and leaves excessive empty space at 390px. Fit the whole gesture beside the action where space permits. Otherwise omit the art and reclaim its padding.

### 11. Make the forms easier to correct

**M · Low risk · No owner facts needed.**

On Demo and Contact, focus the first invalid field and associate each error with its input. At 390px a message at the bottom can leave the problem off screen. On Demo, make “Not on channels yet” exclusive and include Google Ads and Snapchat in the channel choices. Replace “The three we hear most” with “Three questions to bring” so examples stand on their own.

### 12. Let keyboard users bypass and dismiss navigation

**M · Low risk · No owner facts needed.**

At 1440px, tab from Platform to Feed Management and press Escape. The panel stays open while focus remains inside. Give the overview link and menu toggle distinct controls, expose the expanded state and return focus to the toggle on Escape without reopening. Add a visible-on-focus skip link and a main landmark on all 26 pages so repeat visitors can reach the page in one step.

## Using the new Scout poses

### 13. Give each appearance a purpose

**M overall · Low risk, except for the confirmation state · Owner to choose the hero and confirm the receipt condition in item 2.**

Use the six owner-made WebP cutouts in `assets/scout/`. The original PNGs in `_build/art/scout-originals/` are source files only. The approved Scout’s face, proportions, orange neckerchief and binoculars stay intact. The earlier generated character concept is retired.

Choose one main Scout moment per page and never more than one Scout in a section. On Home, give the hero priority and remove the repeated character appearances from the setup guide, channel scene and closing band. Start with Point and Wave. Reserve the other four for the situations below.

| Approved pose | Placement and purpose | Effort, risk and dependency |
| --- | --- | --- |
| `scout-point.webp` | **Home hero.** Stand Scout to the left of the product example so his raised paw leads the eye right toward the prepared fields and destinations. Keep space beyond his fingertip. On narrow screens put the product beside his paw or omit the cutout. If the current hero stays, use this pose beside the Channels list instead. | M · Medium · Owner picks the placement. |
| `scout-wave.webp` | **Demo introduction.** Replace the clipboard presenter with a greeting beside the form. Contact already has a waving mail carrier with a letter, a stronger cue for that page. Keep it. | S · Low · No additional facts. |
| `scout-binoculars.webp` | **Price Intelligence hero.** Keep the sunrise scene on desktop. Use the cutout as an alternative where the narrow crop hides the binoculars. The gesture makes market monitoring clear before visitors read the comparison. | S · Low · No additional facts. |
| `scout-arms-crossed.webp` | **Security closing section.** Replace the generic closing Scout with this quieter stance beside the contact route. Keep the security disclosures and limits of coverage in plain text, free of badge imagery. | S · Low · No additional facts. |
| `scout-thumbs-up.webp` | **Pricing close.** Use the closed smile and hand on hip after the plan comparison, away from the individual plans. A restrained invitation suits a decision the merchant still controls. | S · Low · No additional facts. |
| `scout-thumbs-up-grin.webp` | **Demo receipt only.** Replace Wave in the same space after a request is genuinely received. Reserve the grin for that completed action. An opened email draft, unresolved barcode or pending channel review does not qualify. | S · Medium · Depends on verified receipt in item 2. |

## Implementation guardrails for a later pass

Keep the palette, fonts, logo, existing artwork and all sample data. Use real text for the explanation and empty alt attributes on decorative cutouts where adjacent copy carries the meaning. No new libraries, fonts, video or motion are needed. Preserve keyboard focus, reduced motion, 44px targets and readable mobile text.

Make responsive changes in `_build/` and regenerate with `node _build/responsive.mjs`. Never edit the generated blocks or their managed link destinations by hand. Run `node _build/responsive.mjs --check`, repeat the three-width review and check narrow layouts at 360 and 375px. Verify keyboard navigation, sample values and failed form delivery before release.
