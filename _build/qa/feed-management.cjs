// Run against the same server and Playwright installation as diagnostics.cjs.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL('platform/feed-management/', process.argv[2] || 'http://127.0.0.1:3300/');
async function check(browser, width, height, mode) {
  const mobile = width < 768;
  const page = await browser.newPage({
    viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    reducedMotion:mode === 'static' ? 'reduce' : 'no-preference',
    javaScriptEnabled:mode !== 'no-js'
  });
  page.setDefaultTimeout(15000);
  const scene = page.locator('.feed-scene');
  const film = scene.locator('video');
  const button = scene.locator('button');
  const show = () => scene.evaluate(el => el.scrollIntoView({block:'start', behavior:'instant'}));
  let requests = 0;
  page.on('request', request => { if (request.url().endsWith('/feed-management.mp4')) requests++; });
  try {
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    const rows = scene.locator('tbody tr');
    assert.deepEqual(await rows.locator('th>span').evaluateAll(items => items.map(item => item.lastChild.textContent)), ['Google Shopping','Meta','Amazon']);
    assert.deepEqual(await rows.locator('.feed-state').allTextContents(), ['Live','Live','Paused']);
    assert.ok(await scene.locator('.feed-land img').evaluate(img => img.naturalWidth > 0));
    assert.equal(await scene.locator('figcaption').textContent(), 'Sample workspace');
    const card = await scene.locator('.feed-card').boundingBox();
    assert.ok(card.x >= 0 && card.x + card.width <= width);
    if (mobile) assert.equal(requests, 0);
    if (mode === 'tap') await button.tap();
    else if (width < 1152) await show();
    if (mode === 'static' || mode === 'no-js') {
      await page.waitForTimeout(300);
      assert.ok(await button.isHidden() && await film.isHidden());
      assert.equal(requests, 0);
      return;
    }
    for (const cue of ['shopping','meta','amazon']) {
      await page.waitForSelector('[data-cue="' + cue + '"]');
      const box = await scene.locator('.feed-' + cue).boundingBox();
      assert.ok(box.y >= 64 && box.y + box.height <= height, cue + ' must be visible during its highlight');
      assert.ok(await film.isVisible());
    }
    await page.waitForSelector('[aria-label="Replay Scout"]');
    assert.ok(await film.evaluate(v => v.ended && v.muted && v.playsInline && !v.loop));
    assert.ok(await film.isHidden());
    assert.equal(await scene.getAttribute('data-cue'), null);
    if (mobile) await button.tap();
    else await button.click();
    await page.waitForSelector('[data-cue="shopping"]');
    await button.press('Space');
    assert.equal(await button.getAttribute('aria-label'), 'Resume Scout');
    assert.equal(requests, 1);
  } finally {
    await page.close();
  }
}
async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    for (const size of [[390,844,'scroll'], [375,667,'tap'], [1440,900,'load'], [768,1024,'static'], [360,740,'no-js']]) {
      await check(browser, ...size);
      console.log('Passed', ...size);
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
