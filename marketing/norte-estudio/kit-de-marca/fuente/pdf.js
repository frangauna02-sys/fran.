const { chromium } = require('playwright');
const fs = require('fs');
const [mdPath, logoPath, out] = process.argv.slice(2);
const md = fs.readFileSync(mdPath, 'utf8').trim();
const logo = fs.readFileSync(logoPath, 'utf8').replace(/<title>.*?<\/title>/, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const paras = md.split(/\n\s*\n/).map(p => {
  const m = p.match(/^\*\*(.+?)\*\*\s*(.*)$/s);
  if (m && !m[1].includes('Norte Estudio')) return `<section><h2>${esc(m[1].replace(/[.:]$/, ''))}</h2><p>${inline(m[2])}</p></section>`;
  return `<p class="lead">${inline(p)}</p>`;
}).join('\n');
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600&display=swap" rel="stylesheet">
<style>
@page { size: A4; margin: 16mm 0 14mm; } @page :first { margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { font: 10.4pt/1.55 Inter, sans-serif; color: #0B1F3A; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.portada { height: 297mm; background: #0B1F3A; color: #fff; padding: 22mm 20mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always;
  background-image: radial-gradient(rgba(108,196,245,.2) 1.2px, transparent 1.4px); background-size: 7mm 7mm; }
.portada svg { width: 70mm; height: auto; }
.portada h1 { font: 600 40pt/1.02 "Inter Tight"; letter-spacing: -.035em; }
.portada h1 span { color: #6CC4F5; }
.portada p { color: #A7B7CC; font-size: 12pt; margin-top: 6mm; max-width: 130mm; }
.portada .pie { font-size: 10pt; color: #B9E2FA; }
.cont { padding: 2mm 20mm 0; }
.cont h1 { font: 600 20pt "Inter Tight"; letter-spacing: -.02em; margin-bottom: 2mm; }
.cont .nota { color: #56677F; font-size: 9.5pt; margin-bottom: 7mm; padding: 3mm 4mm; background: #E6F4FD; border-radius: 3mm; }
.lead { font-size: 11pt; margin-bottom: 6mm; }
section { padding-top: 4mm; margin-top: 4mm; border-top: 0.3mm solid #DCE4EF; break-inside: avoid; }
h2 { font: 600 11.5pt "Inter Tight"; color: #1670AD; margin-bottom: 1.5mm; letter-spacing: -.01em; }
p { text-wrap: pretty; }
strong { font-weight: 600; }
</style></head><body>
<div class="portada">
  <div>${logo.replace(/fill="#0B1F3A"/g, 'fill="#FFFFFF"').replace(/stroke="#0B1F3A"/g, 'stroke="#FFFFFF"').replace(/fill="#1670AD"/g, 'fill="#6CC4F5"')}</div>
  <div><h1>Prompt de marca<br><span>Norte Estudio</span></h1>
  <p>Todo lo que describe a la agencia en un solo texto: qué hace, a quién le habla, logo, colores, voz y límites. Para pegar en cualquier herramienta de IA o compartir con quien trabaje con la marca.</p></div>
  <div class="pie">Marketing con rumbo. · norteestudiomkt.com · Diciembre 2026</div>
</div>
<div class="cont">
  <h1>El prompt</h1>
  <div class="nota">Copiá desde "Actuá como…" hasta el final y pegalo al principio de la conversación.</div>
  ${paras}
</div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('ok');
})();
