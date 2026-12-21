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

async function checkMotion(page, route) {
  const rings = page.locator('.workspace-rings');
  await rings.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.emulateMedia({reducedMotion:'no-preference'});
  const waitForState = state => page.waitForFunction(expected => {
    const animations = document.querySelector('.workspace-rings').getAnimations({subtree:true});
    return animations.length === 2 && animations.every(a => a.playState === expected);
  }, state);
  await waitForState('running');
  // Skip past the first pass, then verify both lights still move.
  const initial = await rings.evaluate(el => {
    for (const a of el.getAnimations({subtree:true})) {
      const timing = a.effect.getComputedTiming();
      if (timing.iterations !== Infinity) throw new Error('Expected a repeating animation');
      a.currentTime = timing.duration * 1.25;
    }
    return [...el.children].map(light => getComputedStyle(light).transform);
  });
  await page.waitForFunction(before => [...document.querySelector('.workspace-rings').children]
    .every((light,i) => getComputedStyle(light).transform !== before[i]), initial);
  await page.evaluate(() => scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
  await waitForState('paused');
  const times = await rings.evaluate(el => el.getAnimations({subtree:true}).map(a => a.currentTime));
  await rings.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  await waitForState('running');
  const resumed = await rings.evaluate(el => el.getAnimations({subtree:true}).map(a => a.currentTime));
  assert.ok(resumed.every((t,i) => t >= times[i]), route + ' should resume in place');
  await page.keyboard.press('Escape');
  await waitForState('paused');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await rings.evaluate(el => el.getAnimations({subtree:true}).length), 0, route);
}

async function run() {
  const { PAGES } = await import('./audit-pages.mjs');
  const routes = PAGES.filter(p => p.startsWith('platform/') || (p.startsWith('channels/') && p !== 'channels/'));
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
      await checkMotion(page, route);
      console.log('Passed',route);
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
