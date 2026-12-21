// Run against the same static server and Playwright installation as watch.cjs.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL('platform/diagnostics/', process.argv[2] || 'http://127.0.0.1:3300/');
async function check(browser, width, height, options = {}) {
  const mobile = width < 768;
  const page = await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile, ...options});
  page.setDefaultTimeout(15000);
  const scene = page.locator('.diagnostic-scene');
  const land = scene.locator('.diagnostic-land');
  const film = land.locator('video');
  const control = scene.locator('button');
  const show = () => scene.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}));
  const press = () => mobile ? control.tap() : control.click();
  // Hold the first request until the opening pose is captured. The button changes from Play to Replay.
  const capture = () => land.screenshot({style:'.diagnostic-control{visibility:hidden!important}'});
  let release, requests = 0;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route('**/diagnostics.mp4', async route => {
    requests++;
    await hold;
    await route.continue();
  });
  try {
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    await show();
    const box = await scene.locator('.problem-card').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width);
    assert.equal(await scene.locator('code').textContent(), 'variants.barcode');
    assert.ok(await land.locator('img').evaluate(img => img.naturalWidth > 0));
    const initial = await capture();
    release();
    if (options.reducedMotion === 'reduce' || options.javaScriptEnabled === false) {
      assert.ok(await control.isHidden() && await film.isHidden());
      assert.equal(requests, 0);
      console.log('Passed static fallback', width, options);
      return;
    }
    for (const cue of ['error','issue','field']) {
      await page.waitForSelector('[data-cue="' + cue + '"]');
      assert.ok(await film.isVisible());
    }
    await page.waitForSelector('[aria-label="Replay Scout"]');
    assert.ok(await film.evaluate(v => v.ended && v.paused && v.muted && v.playsInline && !v.loop));
    assert.ok(await film.isHidden());
    assert.equal(await scene.getAttribute('data-cue'), null);
    assert.ok(initial.equals(await capture()), 'The closing still should match the opening still');
    await page.evaluate(() => window.scrollTo({top:document.body.scrollHeight, behavior:'instant'}));
    await page.waitForTimeout(300);
    await show();
    await page.waitForTimeout(500);
    assert.ok(await film.evaluate(v => v.ended));
    await press();
    await page.waitForSelector('[data-cue="error"]');
    await press();
    assert.equal(await control.getAttribute('aria-label'), 'Resume Scout');
    await control.press('Space');
    await page.waitForSelector('[aria-label="Pause Scout"]');
    assert.equal(requests, 1);
    console.log('Passed playback, still and replay', width);
  } finally {
    release();
    await page.close();
  }
}

async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    await check(browser, 390, 844);
    await check(browser, 1440, 900);
    await check(browser, 768, 1024, {reducedMotion:'reduce'});
    await check(browser, 360, 740, {javaScriptEnabled:false});
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
