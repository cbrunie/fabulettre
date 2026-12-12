// Capture PNG (et PDF de contrôle) d'une lettre Fabulettre, avec vérifications de mise en page.
// Usage : NODE_PATH=$(npm root -g) node src/layout/capture.mjs <lettre.html> <apercu.png> [--pdf sortie.pdf] [--nb]
//   --nb : capture en niveaux de gris (simulation d'une imprimante noir et blanc).
// Vérifie : nombre de pages A4 à l'impression, bulles/cartouches qui sortent de leur case, texte coupé.
// Propriétaire : creative-director. Licence MIT. Playwright (Apache 2.0) doit être préinstallé.
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
// Playwright global (préinstallé) : NODE_PATH ou `npm root -g`
const require = createRequire(import.meta.url);
const racines = [...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)];
try { racines.push(execSync('npm root -g').toString().trim()); } catch {}
const { chromium } = require(require.resolve('playwright', { paths: racines }));

const [, , html, png, ...opts] = process.argv;
if (!html || !png) { console.error('usage: capture.mjs <lettre.html> <apercu.png> [--pdf x.pdf] [--nb]'); process.exit(2); }
const pdf = opts.includes('--pdf') ? opts[opts.indexOf('--pdf') + 1] : null;
const nb = opts.includes('--nb');
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.6 });
await page.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => document.documentElement.dataset.ajuste === 'oui', null, { timeout: 5000 }).catch(() => {});
if (nb) await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });

const rapport = await page.evaluate(() => {
  const pb = [];
  const r = (e) => e.getBoundingClientRect();
  for (const c of document.querySelectorAll('.case')) {
    const rc = r(c);
    for (const el of c.querySelectorAll('.bulle, .cartouche')) {
      const re = r(el);
      if (re.bottom > rc.bottom + 1 || re.right > rc.right + 1 || re.left < rc.left - 1 || re.top < rc.top - 1)
        pb.push(`${c.dataset.id} : ${el.className.split(' ')[0]} déborde de la case (« ${el.textContent.trim().slice(0, 30)} »)`);
    }
  }
  for (const p of document.querySelectorAll('.page')) {
    if (p.scrollHeight > p.clientHeight + 1) pb.push(`page ${[...p.parentNode.children].indexOf(p) + 1} : contenu plus haut que la page A4`);
  }
  const fontes = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family);
  return { pb, fontes: [...new Set(fontes)] };
});
await page.screenshot({ path: png, fullPage: true });
{
  const buf = await page.pdf({ preferCSSPageSize: true, printBackground: true, ...(pdf ? { path: pdf } : {}) });
  const n = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`Pages A4 à l'impression : ${n}`);
}
console.log('Polices chargées :', rapport.fontes.join(', ') || 'aucune (réseau ?)');
console.log(rapport.pb.length ? 'Problèmes :\n- ' + rapport.pb.join('\n- ') : 'Aucun débordement détecté.');
await browser.close();
