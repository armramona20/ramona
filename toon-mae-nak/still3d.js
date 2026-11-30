// node still3d.js out_prefix t1 t2 ...  (serves folder so ES modules load)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname, MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error(m.text()));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${process.env.PAGE || 'shot3d.html'}`); await p.evaluate(() => window.ready());
  for (const t of process.argv.slice(3)) { const t0 = Date.now(); await p.evaluate(async t => { await window.renderAt(+t); }, t); await p.screenshot({ path: `${process.argv[2]}_${t}.png` }); console.log(t, Date.now() - t0, 'ms'); }
  await b.close(); srv.close(); })();
