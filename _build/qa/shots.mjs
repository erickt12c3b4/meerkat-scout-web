// Review screenshots: every page, full length, at 1440px desktop and on an iPhone 12 (390px), named by page.
// Usage: node shots.mjs <baseURL> <outDir>      → <outDir>/desktop/<page>.png and <outDir>/iphone/<page>.png
// Runs in WebKit like audit.mjs. Set PW_BROWSER=chromium (and PW_EXECUTABLE=/path/to/chrome if needed) to use Chrome.
import * as pw from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { PAGES } from './audit-pages.mjs';

const [base0, out] = process.argv.slice(2);
if (!base0 || !out) { console.error('usage: node shots.mjs <baseURL> <outDir>'); process.exit(2); }
const base = base0.replace(/\/?$/, '/');
const engine = process.env.PW_BROWSER || 'webkit';
const { defaultBrowserType, ...iphone } = pw.devices['iPhone 12'];
const TARGETS = { desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, iphone };
const slug = p => p.replace(/\/$/, '').replace(/\//g, '-') || 'home';

const browser = await pw[engine].launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE, args: ['--no-sandbox'] } : {});
for (const [name, device] of Object.entries(TARGETS)) {
  const ctx = await browser.newContext(device);
  const page = await ctx.newPage();
  await fs.mkdir(path.join(out, name), { recursive: true });
  for (const p of PAGES) {
    await page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
    // lazy images only load near the viewport: walk the page once, then wait for every image and the fonts
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); }
      scrollTo(0, 0);
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.decode ? i.decode().catch(() => 0) : 0));
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, name, slug(p) + '.png'), fullPage: true, scale: 'css', animations: 'disabled' });
    console.log(name.padEnd(8), slug(p));
  }
  await ctx.close();
}
await browser.close();
