// Apre con Chromium le pagine "mostre" di ogni sede in venues.json e ne stampa il testo.
// Uso (dalla cartella della skill): PW=$(npm root -g)/playwright node scripts/sweep.cjs [venues.json] [filtro-sede] > /tmp/sweep.txt
const { chromium } = require(process.env.PW || 'playwright');
const fs = require('fs');
const path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'venues.json');
const filter = (process.argv[3] || '').toLowerCase();
const venues = JSON.parse(fs.readFileSync(file)).filter(v => v.sede.toLowerCase().includes(filter));
const jobs = venues.flatMap(v => v.urls.map(u => [v.sede, u]));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/141 Safari/537.36', locale: 'it-IT' });
  const out = new Array(jobs.length);
  let i = 0;
  const worker = async () => {
    while (i < jobs.length) {
      const k = i++; const [sede, url] = jobs[k];
      const page = await ctx.newPage();
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 });
        await page.waitForTimeout(4000);
        const text = await page.evaluate(() => document.body.innerText.replace(/\n{2,}/g, '\n'));
        out[k] = `##### ${sede} | ${url}\n${text.slice(0, 12000)}`;
      } catch (e) {
        out[k] = `##### ${sede} | ${url}\nERR ${e.message.split('\n')[0]}`;
      }
      await page.close();
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  console.log(out.join('\n\n'));
  await browser.close();
})();
