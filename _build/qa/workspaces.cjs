// Check the actual circle, since the bounding box of a rotating square extends past its border.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

async function check(page, route, width) {
  await page.setViewportSize({width, height:900});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const name = route + ' ' + width;
  const rings = page.locator('.workspace-rings');
  const sizes = await rings.evaluate(el => {
    const frame = el.closest('figure').getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return [...el.children].map(ring => {
      const matrix = new DOMMatrix(getComputedStyle(ring).transform);
      const rect = ring.getBoundingClientRect();
      const diameter = rect.width / (Math.abs(matrix.a) + Math.abs(matrix.b));
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      const clearance = Math.min(x-frame.left, frame.right-x, y-frame.top, frame.bottom-y) - diameter/2;
      return {clearance, portion:diameter / Math.min(box.width,box.height), round:Math.abs(rect.width-rect.height)<2};
    });
  });
  assert.equal(sizes.length, 2, name);
  for (const ring of sizes) {
    assert.ok(ring.round && ring.portion > .86 && ring.clearance > 0, name + ' ' + JSON.stringify(ring));
  }
  assert.equal(await rings.evaluate(el => el.getAnimations({subtree:true}).length), 0, name);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
  assert.ok(await page.locator('figure .workspace-label').isVisible(), name);
}

async function run() {
  const { PAGES } = await import('./audit-pages.mjs');
  const routes = PAGES.filter(p => p.startsWith('channels/') && p !== 'channels/');
  routes.push('platform/price-intelligence/', 'platform/rules-engine/');
  const base = process.argv[2] || 'http://127.0.0.1:3300/';
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    for (const route of routes) {
      await page.goto(new URL(route, base).href);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [360,390,768,1152,1440,1920]) await check(page,route,width);
      if (route === 'channels/google-ads/') {
        await page.addStyleTag({content:'.google-ads {display:none!important}'});
        const product = page.locator('.search-listing img');
        assert.ok(await product.isVisible() && await product.evaluate(img => img.naturalWidth > 0));
      }
      console.log('Passed',route);
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('channels/google-shopping/',base).href);
    const rings = page.locator('.workspace-rings.is-lit');
    await rings.waitFor();
    const timings = await rings.evaluate(el => el.getAnimations({subtree:true}).map(a => a.effect.getComputedTiming().endTime));
    assert.ok(timings.length === 2 && timings.every(ms => ms > 0 && ms <= 5000));
    console.log('Passed single sweep');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
