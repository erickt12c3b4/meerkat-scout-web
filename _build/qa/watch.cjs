// Run against the same static server and Playwright installation as platform.cjs.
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
  const film = root.locator('.watch-land video');
  const act = item => mobile ? item.tap() : item.click();
  const detail = root.locator('.watch-detail a');
  const state = value => page.locator('#channels[data-scan="' + value + '"]').waitFor({timeout:12000});
  try {
    await page.addInitScript(() => {
      window.visited = new Map();
      new MutationObserver(() => {
        const current = document.querySelector('#channels .is-scanning .watch-name');
        if (!current || window.visited.has(current.textContent)) return;
        const video = document.querySelector('#channels video');
        window.visited.set(current.textContent, {
          time:video.currentTime,
          visible:getComputedStyle(video).opacity === '1',
          sight:document.querySelector('.watch-caption').textContent
        });
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class']});
    });
    await page.goto(url.href);
    await page.evaluate(() => document.fonts.ready);
    const names = await buttons.locator('.watch-name').allTextContents();
    assert.equal(names.length, guides.length);
    if (reducedMotion === 'reduce') {
      assert.ok(await replay.isHidden());
      assert.equal(await film.evaluate(v => v.currentSrc), '');
    } else {
      await state('done');
      const scan = await page.evaluate(() => Array.from(window.visited));
      assert.deepEqual(scan.map(([name]) => name), names);
      scan.forEach(([name, cue], i) => {
        assert.ok(cue.visible);
        assert.equal(cue.sight, name);
        assert.ok(Math.abs(cue.time - i * .75) < .3, name + ' out of sync at ' + cue.time);
      });
      assert.ok(await film.evaluate(v => v.muted && v.playsInline && v.ended && v.duration === 7.5));
      assert.equal(await film.evaluate(v => getComputedStyle(v).opacity), '0');
      assert.equal(await detail.getAttribute('href'), 'channels/google-shopping/');
      await act(replay);
      await page.waitForSelector('#channels.watch-film .is-scanning');
      await act(replay);
      await state('paused');
      const pausedAt = await film.evaluate(v => v.currentTime);
      const frozen = await root.locator('.watch-caption').textContent();
      await page.waitForTimeout(750);
      assert.equal(await root.locator('.watch-caption').textContent(), frozen);
      assert.ok(await film.evaluate((v, t) => v.paused && Math.abs(v.currentTime - t) < .05, pausedAt));
      await act(replay);
      await page.waitForFunction(t => document.querySelector('#channels video').currentTime > t + .1, pausedAt);
    }
    for (const i of [7,2,6,0,1,3,4,5,8,9]) {
      const button = buttons.nth(i);
      await act(button);
      assert.equal(await root.getAttribute('data-scan'), 'done');
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await button.getAttribute('aria-label'), names[i] + ', ' + states[i]);
      assert.equal(await root.locator('.watch-caption').textContent(), names[i]);
      assert.equal(await root.locator('.watch-lens .watch-mark').count(), 2);
      assert.ok(await film.evaluate(v => v.paused && getComputedStyle(v).opacity === '0'));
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
