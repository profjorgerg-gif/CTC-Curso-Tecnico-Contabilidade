const { chromium } = require('playwright'); const fs = require('fs');
const URL = 'http://localhost:5173/';
async function abrir(p, estado) {
  await p.goto(URL);
  await p.evaluate((d) => { localStorage.clear(); localStorage.setItem('mockdb', JSON.stringify(d)); localStorage.setItem('mockuser', JSON.stringify({ uid: 'AL1', email: 'ana.demo@gmail.com', displayName: 'Ana Clara Souza' })); document.cookie = `ctc-confirmado-AL1=${Date.now() + 3600e3}; path=/`; }, estado);
}
const salvar = async (p, f) => fs.writeFileSync(f, await p.evaluate(() => localStorage.getItem('mockdb')));
async function lancar(p, hist, linhas) {
  await p.selectOption('#l-tipo', 'Lançamento livre'); await p.waitForTimeout(300);
  await p.fill('#l-hist', hist);
  // garante o número de linhas
  let n = await p.locator('input[id^="l-conta-"]').count(); console.log('n', n, await p.$$eval('[id^="l-conta-"]', (l) => l.map((x) => x.tagName + '#' + x.id).join(',')));
  while (n < linhas.length) { const bt = p.getByRole('button', { name: '+ Débito', exact: true }); await bt.dispatchEvent('click'); await p.waitForTimeout(400); n++;  }
  await p.waitForTimeout(500); await p.screenshot({ path: 'dbg-linhas.png' });
  console.log('ids', await p.$$eval('[id^="l-dc-"]', (l) => l.map((x) => x.id).join(',')));
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    await p.selectOption(`#l-dc-${i}`, l.dc === 'D' ? { label: 'Débito' } : { label: 'Crédito' });
    await p.fill(`#l-conta-${i}`, ''); await p.click(`#l-conta-${i}`); await p.keyboard.type(l.conta, { delay: 10 }); await p.keyboard.press('Tab'); await p.waitForTimeout(200);
    if (l.qtd) { await p.fill(`#l-qtd-${i}`, String(l.qtd)); if (l.unit) await p.fill(`#l-unit-${i}`, String(l.unit)); }
    if (l.valor && await p.locator(`#l-valor-${i}`).isEditable()) await p.fill(`#l-valor-${i}`, String(l.valor));
  }
  await p.waitForTimeout(300);
  await p.click('button:text-is("Lançar")'); await p.waitForTimeout(1200);
  const avisos = await p.locator('main .aviso').allInnerTexts();
  console.log(hist, '->', avisos.slice(-2).join(' | ').slice(0, 200));
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  // base: sem empresa
  const base = JSON.parse(fs.readFileSync('estado.json'));
  for (const k of Object.keys(base)) if (k.startsWith('empresas/')) delete base[k];
  fs.writeFileSync('e-base.json', JSON.stringify(base));
  await abrir(p, base);
  await p.goto(URL + '#empresa'); await p.reload(); await p.waitForTimeout(1500);
  await p.fill('#ramo-demo_2027001', 'Loja de materiais de escritório'); await p.fill('#cap-demo_2027001', '50000');
  await p.click('button:has-text("Salvar cadastro")'); await p.waitForTimeout(1000);
  await salvar(p, 'e-cadastro.json');
  // lançamentos
  await abrir(p, JSON.parse(fs.readFileSync('estado-saldos.json')));
  await p.goto(URL + '#escrituracao'); await p.reload(); await p.waitForTimeout(1500);
  await p.click('main button:text-is("Lançamentos")'); await p.waitForTimeout(1000);
  await lancar(p, 'Compra de mercadorias à vista', [{ dc: 'D', conta: '1.1.3.01', qtd: 100, unit: 20, valor: 2000 }, { dc: 'C', conta: '1.1.1.01', valor: 2000 }]);
  await lancar(p, 'Compra de mercadorias a prazo', [{ dc: 'D', conta: '1.1.3.01', qtd: 50, unit: 25, valor: 1250 }, { dc: 'C', conta: '2.1.1.01', valor: 1250 }]);
  await lancar(p, 'Venda de mercadorias à vista', [{ dc: 'D', conta: '1.1.1.02.01', valor: 3000 }, { dc: 'C', conta: '4.1.1.01', valor: 3000 }, { dc: 'D', conta: '6.2.01', valor: 800 }, { dc: 'C', conta: '1.1.3.01', qtd: 40, valor: 800 }]);
  await p.screenshot({ path: 'prep-lanc.png', fullPage: true });
  await salvar(p, 'e-lancado.json');
  console.log('ERROS', erros); await b.close();
})();
