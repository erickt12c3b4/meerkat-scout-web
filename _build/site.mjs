// Site-wide values the build writes into every page.
//
// START_URL is the ONE place the trial and sign-in buttons get their destination. Every "Start free trial",
// "Start your 14-day free trial" and "Sign in" link in the 26 pages carries data-cta="trial" or data-cta="signin";
// `node _build/responsive.mjs` sets their href from here. Never edit those hrefs inside an index.html.
//
// Today it points at the install instructions, because the Shopify App Store listing is not live. When it is,
// change this one line to the listing's full https:// address and run `node _build/responsive.mjs`.
// A value without a scheme is a path from the site root; the build makes it relative for each page.
export const START_URL = 'help/#install';

export const CTA_LINKS = {
  trial: START_URL,   // Start free trial · Start your 14-day free trial
  signin: START_URL,  // Sign in (Scout opens inside the Shopify admin; there is no separate login page)
};
