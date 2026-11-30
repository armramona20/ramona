// node still.js page.html out.png W H [evalExpr]
const { chromium } = require('playwright');
(async () => { const [, , pg, out, w, h, ev] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + __dirname + '/' + pg); if (ev) await p.evaluate(ev); await p.waitForTimeout(200);
  await p.screenshot({ path: out }); await b.close(); })();
