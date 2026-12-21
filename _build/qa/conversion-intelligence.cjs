// Run against the same server and Playwright installation as diagnostics.cjs.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL('platform/conversion-intelligence/', process.argv[2] || 'http://127.0.0.1:3300/');
async function check(browser, width, height, mode) {
  const mobile = width < 768;
  const page = await browser.newPage({
    viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    reducedMotion:mode === 'static' ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(15000);
  try {
    const scene = page.locator('.conversion-scene');
    const film = scene.locator('video');
    let requests = 0;
    page.on('request', request => { if (request.url().endsWith('/conversion-intelligence.mp4')) requests++; });
    if (mode === 'saver') await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', {value:{saveData:true}});
    });
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await scene.locator('button,video[controls]').count(), 0);
    assert.equal(await scene.locator('figcaption').textContent(), 'Sample workspace');
    assert.deepEqual(await scene.locator('.conversion-activity strong').allTextContents(), ['41','1,920','$5,289']);
    assert.match(await scene.locator('.conversion-note').textContent(), /Store activity is not attributed to this channel/);
    assert.ok(await scene.locator('img').first().evaluate(img => img.naturalWidth > 0));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (mobile) assert.equal(requests, 0);
    if (width < 1152) await scene.evaluate(el => el.scrollIntoView({block:'start', behavior:'instant'}));
    if (mode === 'static' || mode === 'saver') {
      await page.waitForTimeout(300);
      assert.ok(await film.isHidden());
      assert.equal(requests, 0);
    } else {
      for (const cue of ['issue','activity','review']) {
        await page.waitForSelector('.conversion-scene[data-cue="' + cue + '"]');
        const box = await scene.locator('.conversion-' + cue).boundingBox();
        assert.ok(box.y >= 64 && box.y + box.height <= height, cue + ' must be visible');
        assert.ok(await film.isVisible());
      }
      await film.waitFor({state:'hidden'});
      assert.ok(await film.evaluate(v => v.ended && v.paused && v.muted && v.playsInline && !v.loop));
      const ending = scene.locator('.conversion-land img[src$="conversion-intelligence-end.webp"]');
      await ending.waitFor();
      assert.ok(await film.isHidden());
      await page.evaluate(() => window.scrollTo({top:document.body.scrollHeight, behavior:'instant'}));
      await page.waitForTimeout(250);
      await scene.evaluate(el => el.scrollIntoView({block:'start', behavior:'instant'}));
      assert.ok(await ending.evaluate(img => img.complete && img.naturalWidth > 0));
      await page.waitForTimeout(500);
      assert.ok(await film.evaluate(v => v.ended && v.paused));
      assert.equal(await scene.getAttribute('data-cue'), null);
      assert.equal(requests, 1);
    }
    const link = scene.getByRole('link', {name:'Review feed issue'});
    assert.ok((await link.boundingBox()).height >= 44);
    await link.click();
    await page.waitForURL(u => u.hash === '#table');
  } finally {
    await page.close();
  }
}
async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    for (const size of [[390,844,'scroll'], [375,667,'scroll'], [1440,900,'load'], [768,1024,'static'], [360,740,'static'], [390,844,'saver']]) {
      await check(browser, ...size);
      console.log('Passed', ...size);
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
