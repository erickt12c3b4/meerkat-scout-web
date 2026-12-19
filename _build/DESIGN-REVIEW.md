# Meerkat Scout design and copy review

This review compares `astra-bold` with `astra-polish` at `39999fa`. All 26 pages use the existing Geist families, Scout artwork and palette. The original colors inside the channel marks and product examples remain.

## Design decisions

- **Home** opens with a circular crop of the existing Scout scene and three sample signals. The dashboard now has room for all its rows in the catalog section. The three product sections pair a question or outcome with a full sample interface. The four setup steps now follow reading order.
- **Pricing** puts the plan choice beside the billing terms. The price, plan limits and actions line up across the three plans. Growth gets the ink background, a high-contrast action and first position when stacked. No popularity label was added.
- **Platform** pairs each capability with an existing example. The Rules Engine starts with the input and output so readers can inspect the transformations afterward.
- **Channels** separates the channel preview from the merchant requirements. The directory distinguishes feed channels from marketplaces, and the ten details use the same placement for type, connection and seller information.
- **Help, security and legal** use a dark title area and clear reading sections. The long help and policy pages have a collapsible contents list. Demo and contact put the form immediately below the introduction on narrow screens.
- **Interaction** uses restrained hover feedback and visible keyboard focus. Escape returns focus to the menu button. Reduced motion disables animation, transitions and smooth scrolling. The existing contact verification widget uses its compact layout when less than 304px is available.

## Copy changes

Every wording change is listed below. Repeated instances of the same wording are identified by location. Line wrapping, emphasis and the order of unchanged text are layout decisions.

### Navigation, homepage and pricing

| Location | Before | After |
| --- | --- | --- |
| Header, all 26 pages | Sign in | How to sign in |
| Mobile menu, all 26 pages | Sign in | How to sign in |
| Home, opening headline | Make every product ready for every channel. | Every product. Ready for every channel. |
| Home, opening action | Book a demo | Book a demo → |
| Home, repeated line after the opening actions | One catalog. Every destination. | Removed here. It remains the catalog heading and in the footer. |
| Home, Diagnostics | Every rejection, translated into one clear fix. | Every rejection. One clear fix. |
| Home, Price Intelligence | Know when your price has drifted from the market. | See where your price drifts from the market. |
| Home, Conversion Intelligence | See which feed problems deserve attention first. | Which feed problems come first? |
| Home, Starter | SKU-based catalog allowance | Up to 1,000 SKUs |
| Home, Growth | Expanded SKU allowance | Up to 10,000 SKUs |
| Home, Scale | Scale-level SKU allowance | Up to 100,000 SKUs |
| Home, Starter action | Start free trial | How to start a trial |
| Home, Growth action | Start free trial | How to start a trial |
| Home, closing action | Start your 14-day free trial | How to start your 14-day trial |
| Pricing, Starter action | Start free trial | How to start a trial |
| Pricing, Growth action | Start free trial | How to start a trial |
| Pricing, Scale action | Start free trial | How to start a trial |
| Pricing, closing action | Start your 14-day free trial | How to start your 14-day trial |
| Home, opening sample signals | — | Sample workspace |
| Home, catalog dashboard | — | Sample workspace |
| Home, Diagnostics example | — | Sample workspace |
| Home, Price Intelligence example | — | Sample workspace |

The three SKU limits come directly from the full pricing page. The two original “Sample workspace” captions on the homepage remain in place.

### Platform

| Page and location | Before | After |
| --- | --- | --- |
| Feed Management, headline | One catalog, kept current. Every feed, under control. | One catalog. Every feed under control. |
| Feed Management, overview | Illustrative workspace | Sample workspace |
| Feed Management, generation history | Illustrative run | Sample workspace |
| Feed Management, pause preview | Illustrative preview | Sample workspace |
| Diagnostics, headline | Every rejection, from every channel, in one vocabulary. | Every rejection. One vocabulary. |
| Diagnostics, hero | — | Sample workspace |
| Diagnostics, translation example | — | Sample workspace |
| Diagnostics, grouped problems | — | Sample workspace |
| Rules Engine, headline | Rules run top to bottom. What comes out is the feed. | Rules run top to bottom. |
| Rules Engine, introduction | Ordered transformations per feed — set, prepend, append, replace, exclude — with optional match conditions. Order is meaning: for the same field, a later rule wins. | Set, prepend, append or replace field values, or exclude products from a feed. Conditions are optional. When two rules change the same field, the later rule wins. |
| Rules Engine, introduction ending moved into a jump link | Watch one product fall through the stack. | Follow one product ↓ |
| Rules Engine, input and output | — | Sample workspace |
| Rules Engine, rule sequence | — | Sample workspace |
| Rules Engine, CSV import | — | Sample workspace |
| Price Intelligence, headline | Know where your price sits before the market tells you. | See how your price compares. |
| Price Intelligence, hero | Illustrative example | Sample workspace |
| Price Intelligence, market range | — | Sample workspace |
| Price Intelligence, follow-up | Two weeks later · Illustrative example | Two weeks later · Sample workspace |
| Conversion Intelligence, hero | Illustrative example | Sample workspace |
| Conversion Intelligence, activity table | Illustrative data | Sample workspace |
| Conversion Intelligence, matching example | — | Sample workspace |

The Diagnostics hero repeats the existing normalized problem, error badge, Missing GTIN explanation and barcode field from the example below. On phones, the conversion table repeats “Shopify orders” and “GA4 sessions” with their values on each of the four products. No example values changed.

### Channels

| Page | Original headline | Revised headline |
| --- | --- | --- |
| /channels/amazon/ | Not a feed. A catalog with its own schema for every product type — and Scout reads that schema live. | Live requirements for every product type. |
| /channels/bing/ | The same feed, a second Merchant Center, and a lot fewer people competing for the same shelf. | One feed. Two Merchant Centers. |
| /channels/ebay/ | Category aspects from the Taxonomy API — plus two things eBay demands that nothing else does. | Before you list, check policies and location. |
| /channels/google-ads/ | Scout manages the product feed your campaigns run on. It does not run the campaigns. | Scout manages the feed. You run the campaigns. |
| /channels/google-shopping/ | The channel most merchants start with — and the one with the most ways to be disapproved. | See why Google disapproves a product. |
| /channels/ | Ten destinations. Two kinds. The difference is the thing most merchants get wrong. | Ten destinations. Two kinds of connection. |
| /channels/meta/ | One catalog for Facebook and Instagram Shops. One extra step: telling Scout which business it belongs to. | One catalog for Facebook and Instagram Shops. |
| /channels/pinterest/ | Your products as Product Pins — priced, in stock, and linked back to the page that sells them. | From catalog to Product Pins. |
| /channels/snapchat/ | A product catalog under the right organization and the right ad account — Scout asks for both. | Choose your organization and ad account. |
| /channels/tiktok/ | A product catalog for TikTok Shop, attached to the advertiser account you choose. | Connect your TikTok Shop catalog. |
| /channels/walmart/ | The one channel where you paste credentials instead of clicking Authorize — because that's how Walmart hands them out. | Connect Walmart with your API keys. |

The original preview disclaimers remain. These captions were added to label the examples.

| Channel | Location | Added |
| --- | --- | --- |
| Amazon | Opening preview | Sample workspace |
| Amazon | Second product example | Sample workspace |
| Bing | Opening preview | Sample workspace |
| Bing | Second product example | Sample workspace |
| eBay | Opening preview | Sample workspace |
| eBay | Second product example | Sample workspace |
| Google Ads | Opening preview | Sample workspace |
| Google Shopping | Opening preview | Sample workspace |
| Google Shopping | Second product example | Sample workspace |
| Meta | Opening preview | Sample workspace |
| Meta | Second product example | Sample workspace |
| Pinterest | Opening preview | Sample workspace |
| Pinterest | Second product example | Sample workspace |
| Snapchat | Opening preview | Sample workspace |
| Snapchat | Second product example | Sample workspace |
| TikTok | Opening preview | Sample workspace |
| TikTok | Second product example | Sample workspace |
| Walmart | Opening preview | Sample workspace |
| Walmart | Second product example | Sample workspace |

The only wording change on contact, demo, help, security and the four legal pages is the shared navigation label. The form fields, validation messages, policy text and metadata are unchanged.

## Link decisions and open items

- The original sign-in and trial actions pointed to nonexistent `#signin` and `#start-free-trial` fragments. The revised actions open `/help/#install`, which explains installation and access through Shopify admin. These links provide instructions. They do not sign someone in or start a trial directly.
- The homepage header and mobile menu now link to the Channels, Help and Pricing pages, matching the other pages. The header’s demo action now opens the demo page. The two inert opening buttons are working links to the demo page and the setup steps. Controls inside the sample interface are illustrative and stay out of the tab order.
- The Rules Engine link goes to its worked example. No live pricing, checkout, auth, form endpoint or hosting settings changed.
- The source has unconfirmed cookie names, session lifetime and server-log language in the cookie and privacy pages. These require verified operational facts. I left the placeholders intact.
- I kept the sample values, plan prices, published promises, existing imagery, logo, fonts, sitemap and robots file. I left out scroll-triggered entrances so the full product tour remains visible immediately.
