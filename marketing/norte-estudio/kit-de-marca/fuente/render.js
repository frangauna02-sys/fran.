const { chromium } = require('playwright');
const fs = require('fs');
const [src, out, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const pieces = JSON.parse(fs.readFileSync(src + '/pieces.json', 'utf8')).filter(p => !only || p.name.includes(only));
(async () => {
  const b = await chromium.launch();
  for (const p of pieces) {
    const page = await b.newPage({ viewport: { width: p.w, height: p.h }, deviceScaleFactor: 1 });
    await page.goto('file://' + src + '/' + p.name + '.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: out + '/' + p.name + '.png' });
    await page.close();
  }
  await b.close();
  console.log('ok', pieces.length);
})();
