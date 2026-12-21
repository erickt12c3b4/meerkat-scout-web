// Run against the same static server and Playwright installation as tour.cjs.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL(process.argv[2] || 'http://127.0.0.1:3300/');
url.hash = 'channels';
const guides = ['google-shopping','google-ads','bing','meta','tiktok','pinterest','snapchat','amazon','walmart','ebay'];
const states = guides.map(slug => slug === 'amazon' ? 'Credentials required'
  : ['snapchat','bing'].includes(slug) ? 'Ready to connect' : 'Connected');

async function check(browser, width, height, reducedMotion) {
  const mobile = width < 768;
  const page = await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile, reducedMotion});
  const root = page.locator('#channels');
  const buttons = root.locator('button.watch-channel');
  const replay = root.locator('.watch-replay');
  const act = item => mobile ? item.tap() : item.click();
  const detail = root.locator('.watch-detail a');
  const state = value => page.locator('#channels[data-scan="' + value + '"]').waitFor({timeout:12000});
  try {
    await page.addInitScript(() => {
      window.visited = new Set();
      new MutationObserver(() => {
        const current = document.querySelector('#channels .is-scanning .watch-name');
        if (current) window.visited.add(current.textContent);
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class']});
    });
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    const names = await buttons.locator('.watch-name').allTextContents();
    assert.equal(names.length, guides.length);
    if (reducedMotion === 'reduce') {
      assert.ok(await replay.isHidden());
    } else {
      await state('done');
      assert.deepEqual(await page.evaluate(() => Array.from(window.visited)), names);
      assert.equal(await detail.getAttribute('href'), 'channels/google-shopping/');
      await act(replay);
      await state('running');
      await act(replay);
      await state('paused');
      const frozen = await root.locator('.watch-caption').textContent();
      await page.waitForTimeout(750);
      assert.equal(await root.locator('.watch-caption').textContent(), frozen);
      await act(replay);
      await state('running');
    }
    for (const i of [7,2,6,0,1,3,4,5,8,9]) {
      const button = buttons.nth(i);
      await act(button);
      assert.equal(await root.getAttribute('data-scan'), 'done');
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await button.getAttribute('aria-label'), names[i] + ', ' + states[i]);
      assert.equal(await root.locator('.watch-caption').textContent(), names[i]);
      assert.equal(await detail.getAttribute('href'), 'channels/' + guides[i] + '/');
      assert.ok((await button.boundingBox()).height >= 44);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (reducedMotion === 'reduce') assert.equal(await root.evaluate(e => e.getAnimations({subtree:true}).length), 0);
    }
    assert.deepEqual(await buttons.locator('.watch-state').allTextContents(), states);
    await buttons.first().press('Space');
    assert.equal(await buttons.first().getAttribute('aria-pressed'), 'true');
    console.log('Passed',width,reducedMotion);
  } finally {
    await page.close();
  }
}
async function run() {
  const browser = await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE_PATH});
  try {
    await check(browser, 390, 844, 'no-preference');
    await check(browser, 1440, 900, 'reduce');
    const page = await browser.newPage({javaScriptEnabled:false});
    await page.goto(url.href);
    assert.equal(await page.locator('#channels a.watch-channel:visible').count(), 10);
    assert.equal(await page.locator('#channels button:visible').count(), 0);
    console.log('Passed without JavaScript');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
