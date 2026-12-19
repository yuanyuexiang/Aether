// 在已安装 Playwright 与 Chrome 的环境运行 node ems-demo/tests/strategy.cjs。
// 可设置 CHROME_BIN 指定浏览器。测试只打开本地文件，无需启动服务。
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function verify() {
  const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const local = file => pathToFileURL(resolve(__dirname, file)).href;
    const screen = page.locator('#screen');
    const action = name => page.locator('[data-act="' + name + '"]');
    const click = name => action(name).click();
    const nav = name => page.locator('[data-view="' + name + '"]').click();
    const scene = async (...keys) => {
      await page.locator('#scenario-button').click();
      for (const key of keys) await click('scn-' + key);
      await click('scn-close');
    };
    const text = async (...expected) => {
      const contents = await screen.innerText();
      for (const str of expected) assert.ok(contents.includes(str), '页面未显示 ' + str);
    };
    const preview = () => page.locator('#power-preview strong').first().textContent();
    const slider = page.locator('#request-kw');

    await page.goto(local('../index.html'));
    await nav('strategy');
    await text('站点可放', '44 kW', 'BMS 放电许可');
    assert.equal(await preview(), '放电 30 kW');
    await click('policy-manual');
    await slider.fill('15');
    assert.equal(await action('policy-apply').count(), 0);
    assert.equal(await preview(), '放电 15 kW');
    await click('policy-manual');
    await click('policy-apply');
    await text('PCS 模拟回读 +15.0 kW');
    await click('lease-expire');
    await text('人工授权已到期', '自动目标');
    assert.equal(await preview(), '放电 30 kW');

    // 限到零的调度目标与保护闭锁的处理不同。
    await scene('bmsBlocked');
    await click('policy-manual');
    assert.equal(await preview(), '待机 0 kW');
    await scene('reset');
    await page.selectOption('#site', { index: 1 });
    await text('电池可充', '47 kW');
    await click('policy-manual');
    await click('policy-apply');
    await text('PCS 模拟回读 -40.0 kW');

    // 断网后现场发生告警，平台只能看最后的读数。重连后补传记录。
    await scene('wanOffline', 'fire');
    await text('平台数据已陈旧');
    assert.ok(await action('policy-manual').isDisabled());
    await nav('home');
    await text('-40.0', '数据陈旧');
    await nav('alarms');
    await text('边云链路中断');
    assert.ok(!(await screen.innerText()).includes('消防二级告警'));
    await click('scn-reconnect');
    await text('消防二级告警');
    await nav('diagnostics');
    await text('已拦截', '已补传');
    await nav('strategy');
    await click('policy-manual');
    await text('本轮不下发');
    assert.equal(await action('policy-apply').count(), 0);
    await scene('reset');

    // 新配置排队、下发、生效必须可区分。
    await nav('policyManager');
    await scene('wanOffline');
    await page.locator('[data-act^="draft-edit-"]').first().click();
    await click('draft-publish');
    await text('待下发', '实际生效 R01');
    assert.equal(await action('release-accept').count(), 0);
    await click('scn-reconnect');
    await text('已下发', '实际生效 R01');
    await click('release-accept');
    await text('实际生效 R02');

    await nav('strategy');
    await page.selectOption('#demo-user', 'site-viewer');
    assert.ok(await slider.isDisabled());
    assert.ok(await action('policy-manual').isDisabled());
    await page.selectOption('#demo-user', 'demo-host');
    await page.selectOption('#site', { index: 0 });
    assert.equal(await slider.inputValue(), '15');
    await text('R01');
    await page.setViewportSize({ width: 390, height: 844 });
    await click('policy-manual');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.goto(local('../../work/ems-strategy-lesson.html') + '#concepts');
    const result = page.locator('#aOut');
    await page.locator('[data-p="2"]').click();
    assert.equal(await result.textContent(), '0 kW');
    await page.locator('#aFire').check();
    assert.equal(await result.textContent(), '已闭锁');
    await page.locator('[data-p="0"]').click();
    assert.equal(await result.textContent(), '30 kW');
    await page.locator('#concepts a[href$="#strategy"]').click();
    await page.locator('#request-kw').waitFor();
    assert.equal(await preview(), '放电 30 kW');
    assert.deepEqual(errors, []);
    console.log('通过：两站功率、授权、保护、断网补传、发布回执、只读权限、窄屏与教学算例');
  } finally {
    await browser.close();
  }
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
