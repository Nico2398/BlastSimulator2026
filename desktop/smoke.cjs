// Launches the packaged game, opens the tutorial and fails on any script or
// asset error, or when the menu does not show $VERSION (if set). Usage: node desktop/smoke.cjs <executable> [extra args...]
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const puppeteer = require('puppeteer');

const PORT = 9333;
const CONNECT_ATTEMPTS = 60;

async function connect(game) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await puppeteer.connect({ browserURL: `http://127.0.0.1:${PORT}`, defaultViewport: null });
    } catch (error) {
      if (game.exitCode !== null) throw new Error(`the game exited with code ${game.exitCode}`);
      if (attempt === CONNECT_ATTEMPTS) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

const hasText = (page, text) =>
  page.waitForFunction(t => document.body.innerText.toLowerCase().includes(t), { timeout: 180000 }, text);

async function main() {
  const [executable, ...args] = process.argv.slice(2);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'blastsim-smoke-'));
  // CI runners have no GPU: WebGL goes through SwiftShader.
  const game = spawn(executable, [
    ...args, `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  ], { stdio: 'inherit' });
  try {
    const browser = await connect(game);
    const target = await browser.waitForTarget(t => t.url().startsWith('app://blastsim/'));
    const page = await target.page();
    const errors = [];
    page.on('pageerror', e => errors.push(`script: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    page.on('requestfailed', r => errors.push(`failed: ${r.url()}`));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.reload();

    await hasText(page, 'sandbox');
    // A ref older than the build-time version would ship a mislabelled game.
    const { VERSION } = process.env;
    const menu = await page.evaluate(() => document.body.innerText.toLowerCase());
    if (VERSION && !menu.includes(`v${VERSION.toLowerCase()} ·`)) {
      throw new Error(`the menu does not show version ${VERSION}`);
    }
    // Hidden panels hold their own "tutorial" buttons: take the visible one.
    const tutorial = await page.waitForFunction(() =>
      [...document.querySelectorAll('button')].find(b => b.checkVisibility() && /tutorial/i.test(b.textContent)));
    await tutorial.asElement().click();
    await hasText(page, 'exit tutorial');
    await page.screenshot({ path: 'smoke.png' });

    if (errors.length) throw new Error(`errors while playing:\n${errors.join('\n')}`);
    console.log('Smoke test passed: menu and tutorial opened without errors.');
    await browser.disconnect();
  } finally {
    game.kill();
  }
}

main().then(() => process.exit(0), error => { console.error(error.message); process.exit(1); });
