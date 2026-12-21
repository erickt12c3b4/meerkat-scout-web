// Exercise the homepage sample with the same Playwright installation as audit.mjs.
const { webkit } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL(process.argv[2] || 'http://127.0.0.1:3300/');
url.hash = 'opportunity-queue';
const expected = {
  'pick-shoe': ['Google Shopping', 'Rejected', '38 matched orders', '1,420 product views'],
  'pick-tennis': ['Approved', 'No matched orders', '2,184 product views'],
  'pick-headphones': ['Approved', '4 channels active', 'No GA4 activity']
};

async function exercise(browser, width, height, reducedMotion) {
  const mobile = width < 768;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion });
  try {
    await page.goto(url.href);
    const queue = page.locator('#opportunity-queue');
    const answers = queue.locator('.queue-answer:visible');
    const activate = element => mobile ? element.tap() : element.click();
    assert.equal(await answers.count(), 0);

    for (const [id, facts] of Object.entries(expected)) {
      const choice = queue.locator('#' + id);
      await activate(choice);
      assert.equal(await answers.count(), 1);
      assert.equal(await choice.getAttribute('aria-expanded'), 'true');
      assert.equal(await answers.getAttribute('id'), await choice.getAttribute('aria-controls'));
      const signals = await answers.locator('.queue-signals').innerText();
      for (const fact of facts) assert.ok(signals.includes(fact), id + ' missing ' + fact);
      const card = await choice.boundingBox();
      const answer = await answers.boundingBox();
      assert.ok(mobile ? answer.y >= card.y + card.height - 1 : answer.x >= card.x + card.width - 1);

      const trace = answers.locator('.queue-trace');
      assert.ok(await trace.isHidden());
      await activate(answers.locator('summary'));
      assert.ok(await trace.isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (reducedMotion === 'reduce') assert.equal(await queue.evaluate(el => el.getAnimations({ subtree:true }).length), 0);
    }

    await activate(queue.locator('.queue-reset'));
    assert.equal(await answers.count(), 0);
    await queue.locator('.queue-reveal').press('Enter');
    assert.equal(await answers.getAttribute('id'), 'answer-shoe');
    await page.keyboard.press('Tab');
    assert.ok(await answers.locator('summary').evaluate(el => document.activeElement === el));
    await page.keyboard.press('Space');
    assert.ok(await answers.locator('.queue-trace').isVisible());
    console.log('Passed', width, reducedMotion);
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await webkit.launch({ executablePath: process.env.WEBKIT_EXECUTABLE_PATH });
  try {
    await exercise(browser, 390, 844, 'no-preference');
    await exercise(browser, 1440, 900, 'no-preference');
    await exercise(browser, 360, 740, 'reduce');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
