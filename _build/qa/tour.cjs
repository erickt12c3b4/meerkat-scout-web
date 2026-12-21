// Run with the same Playwright installation as the homepage queue tests.
const assert = require('node:assert/strict');
const { webkit } = require('playwright');

const url = new URL(process.argv[2] || 'http://127.0.0.1:3300/');
url.hash = 'how';
const steps = [
  ['Connect', 'wave', 'meerkatscout.myshopify.com'],
  ['Prepare', 'binoculars', 'No blocking issues'],
  ['Publish', 'point', '4 destinations'],
  ['Improve', 'thumbs-up-grin', '1,284']
];

async function check(browser, width, height, reducedMotion) {
  const mobile = width < 768;
  const page = await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile, reducedMotion});
  try {
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    const tour = page.locator('#how .tour');
    const tabs = tour.getByRole('tab');
    const panel = tour.getByRole('tabpanel');
    const next = tour.locator('.tour-next');
    const activate = control => mobile ? control.tap() : control.click();
    const initial = await tour.boundingBox();

    async function inspect(i) {
      const [name, pose, sample] = steps[i];
      const tab = tabs.nth(i);
      assert.ok((await tab.innerText()).includes(name));
      assert.equal(await tab.getAttribute('aria-selected'), 'true');
      assert.equal(await panel.getAttribute('id'), await tab.getAttribute('aria-controls'));
      assert.ok((await panel.innerText()).includes(sample));
      const portrait = tour.locator('.tour-scout img:visible');
      assert.ok((await portrait.getAttribute('src')).endsWith('/scout-' + pose + '.webp'));
      await portrait.evaluate(image => image.decode());
      assert.equal((await tour.boundingBox()).height, initial.height);
      assert.ok((await next.boundingBox()).height >= 44);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (reducedMotion === 'reduce') {
        assert.equal(await tour.evaluate(el => el.getAnimations({subtree:true}).length), 0);
      }
    }

    await inspect(0);
    for (const index of [1, 2, 3, 0]) {
      await activate(next);
      await inspect(index);
    }
    await activate(tabs.nth(2));
    await inspect(2);
    await tabs.nth(2).press('ArrowLeft');
    await inspect(1);
    await page.keyboard.press('End');
    await inspect(3);
    await page.keyboard.press('ArrowRight');
    await inspect(0);
    assert.ok(await tabs.first().evaluate(el => el === document.activeElement));
    console.log('Passed', width, reducedMotion);
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    await check(browser, 375, 667, 'no-preference');
    await check(browser, 1152, 768, 'reduce');
    await check(browser, 1440, 900, 'no-preference');
    const page = await browser.newPage({javaScriptEnabled:false});
    await page.goto(url.href);
    assert.equal(await page.locator('#how .tour-story:visible').count(), steps.length);
    assert.equal(await page.locator('#how button:visible').count(), 0);
    console.log('Passed without JavaScript');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
