// Check the homepage hero link independently of Scout's playback state.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL(process.argv[2] || 'http://127.0.0.1:3300/');
const features = ['feed-management', 'diagnostics', 'rules-engine', 'price-intelligence', 'conversion-intelligence'];

async function check(browser, width, height, options = {}) {
  const mobile = width < 768;
  const page = await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile, ...options});
  try {
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    const actions = page.locator('.opening-actions');
    const explore = actions.getByRole('link', {name:'Explore the platform', exact:true});
    const demo = actions.getByRole('link', {name:'Request a demo', exact:true});
    assert.equal(await demo.getAttribute('href'), 'demo/');
    assert.equal(await explore.getAttribute('href'), '#platform');
    assert.equal(await page.locator('#how, a[href="#how"]').count(), 0);
    assert.equal(await page.locator('#platform + #channels').count(), 1);
    const links = page.locator('#platform .parts a');
    assert.deepEqual(await links.evaluateAll(items => items.map(a => a.getAttribute('href'))),
      features.map(slug => 'platform/' + slug + '/'));

    assert.equal(await page.locator('.scout-demo button, .price-portrait button, video[controls]').count(), 0);
    if (options.reducedMotion === 'reduce' || options.javaScriptEnabled === false) {
      assert.ok(await page.locator('video').evaluateAll(videos => videos.every(v => !v.currentSrc)));
    } else if (width === 1440) {
      for (const [target, active] of [['.scout','.scout.has-frame'], ['.price-scout','.price-advice.greeting']]) {
        const portrait = page.locator(target);
        await portrait.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}));
        await page.locator(active).waitFor();
        await page.keyboard.press('Escape');
        assert.ok(await portrait.locator('video').evaluate(v => v.paused));
        assert.equal(await page.locator(active).count(), 0);
      }
    }
    const [primary, secondary] = await Promise.all([demo.boundingBox(), explore.boundingBox()]);
    assert.ok(primary.height >= 44 && secondary.height >= 44);
    assert.ok(Math.abs(primary.y - secondary.y) < 1, 'Keep both actions together at ' + width);
    if (mobile) await explore.tap();
    else await explore.press('Enter');
    await page.waitForURL(target => target.hash === '#platform');
    const title = await page.locator('#platform-title').boundingBox();
    const header = await page.locator('header').boundingBox();
    assert.ok(title.y >= header.y + header.height && title.y + title.height < height);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed', width, options);
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    await check(browser, 360, 740);
    await check(browser, 375, 667, {reducedMotion:'reduce'});
    await check(browser, 390, 844, {javaScriptEnabled:false});
    await check(browser, 768, 1024);
    await check(browser, 1152, 768);
    await check(browser, 1440, 900);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
