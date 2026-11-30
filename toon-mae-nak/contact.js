// one still per shot -> contact sheet. node contact.js out.png
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error(m.text()));
  await p.goto('file://' + __dirname + '/index.html');
  const shots = await p.evaluate(() => SHOTS); const dir = process.argv[3] || '/tmp/cs'; execSync(`mkdir -p ${dir}`);
  const files = [];
  for (const [n, a, e] of shots) { if (n === 'black') continue; const t = n === 'ghost' ? a + .6 : a + (e - a) * .72;
    await p.evaluate(t => renderAt(t), t); const f = `${dir}/${n}.png`; await p.screenshot({ path: f }); files.push(f); }
  await b.close();
  execSync(`ffmpeg -v error -y ${files.map(f => `-i ${f}`).join(' ')} -filter_complex "${files.map((_, i) => `[${i}]scale=270:480[s${i}]`).join(';')};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % 7) * 270}_${Math.floor(i / 7) * 480}`).join('|')}:fill=black" ${process.argv[2]}`);
})();
