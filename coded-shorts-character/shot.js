const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +(process.argv[3] || 1) });
  await pg.goto('file://' + __dirname + '/sheet.html'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: process.argv[2] || 'character-sheet.png', fullPage: true }); await b.close();
})();
