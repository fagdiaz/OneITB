#!/usr/bin/env node
/**
 * OneITB23 — Generador Reproducible de Paquete Maestro de Defensa (MOD-07)
 * Reemplaza la compilación externa no versionada (ReportLab 2026-11-09, congelada en 62338cb / 14 Q&A)
 * generando un PDF A4 editorial determinista directamente desde docs/academic/defense/defense-content.json
 * mediante HTML imprimible + Chrome Headless (--print-to-pdf).
 *
 * Uso:
 *   node scripts/docs-build/build-master-packet.mjs --version "3.0" --cutoff-date "Diciembre de 2026" --sha "<SHA>" [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFENSE_DIR = path.join(REPO_ROOT, 'docs/academic/defense');
const ENTREGA_ASSETS = path.join(REPO_ROOT, 'docs/entrega_final/assets');

function parseArgs(argv) {
  const args = {
    version: '',
    cutoffDate: '',
    sha: 'PENDIENTE-SHA-LIMPIO',
    input: path.join(DEFENSE_DIR, 'defense-content.json'),
    outPdf: path.join(DEFENSE_DIR, 'OneITB23-Paquete-maestro.pdf'),
    chrome: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    dryRun: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') { args.dryRun = true; continue; }
    const val = argv[i + 1];
    if (a === '--version') { args.version = val; i += 1; }
    else if (a === '--cutoff-date') { args.cutoffDate = val; i += 1; }
    else if (a === '--sha') { args.sha = val; i += 1; }
    else if (a === '--input') { args.input = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--out-pdf') { args.outPdf = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--chrome') { args.chrome = val; i += 1; }
    else { throw new Error(`Argumento desconocido: ${a}`); }
  }
  if (!args.version || !args.cutoffDate) {
    throw new Error('Parámetros obligatorios: --version y --cutoff-date');
  }
  return args;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toDataUri(filePath, mime) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Falta activo institucional requerido: ${filePath}`);
  }
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function buildHtml(data, opts) {
  const logoBeltran = toDataUri(path.join(ENTREGA_ASSETS, 'logo-beltran-oficial.jpg'), 'image/jpeg');
  const logoBa = toDataUri(path.join(ENTREGA_ASSETS, 'logo-ba-educacion.jpg'), 'image/jpeg');
  const logoOneItb = toDataUri(path.join(ENTREGA_ASSETS, 'logo-oneitb.png'), 'image/png');

  const slidesHtml = data.slides.map((s, idx) => {
    const [title, subtitle, pills, visual, notes, refs, nodes] = s;
    const pillList = String(pills || '').split('|').filter(Boolean).map((p) => `<span class="pill">${esc(p)}</span>`).join('');
    const nodeList = String(nodes || '').split('|').filter(Boolean).map((n) => `<span class="node">${esc(n)}</span>`).join(' <span class="arrow">→</span> ');
    const flowHtml = nodeList ? `<div><strong>Esquema / Flujo:</strong> ${nodeList}</div>` : '';
    return `
      <article class="card">
        <div class="card-head">
          <span class="badge">Lámina ${idx + 1} / ${data.slides.length}</span>
          <h3>${esc(title)}</h3>
        </div>
        <p class="subtitle">${esc(subtitle)}</p>
        <div class="pills">${pillList}</div>
        <div class="meta-grid">
          <div><strong>Recurso visual:</strong> ${esc(visual)}</div>
          <div><strong>Notas del orador:</strong> ${esc(notes)}</div>
          ${flowHtml}
          <div><strong>Referencias de código:</strong> <code>${esc(refs)}</code></div>
        </div>
      </article>`;
  }).join('\n');

  const speechHtml = data.speech.map((b, idx) => {
    const [slideNum, heading, cue, text] = b;
    return `
      <article class="speech-block">
        <div class="speech-head">
          <span class="badge-alt">Bloque ${idx + 1} · Lámina ${esc(slideNum)}</span>
          <h4>${esc(heading)}</h4>
        </div>
        <p class="cue"><strong>Indicación escénica:</strong> ${esc(cue)}</p>
        <p class="spoken">${esc(text)}</p>
      </article>`;
  }).join('\n');

  const qaHtml = data.qa.map((q, idx) => {
    const [question, answer, refs] = q;
    return `
      <article class="qa-item">
        <div class="qa-q"><span class="badge">P${String(idx + 1).padStart(2, '0')}</span> ${esc(question)}</div>
        <p class="qa-a">${esc(answer)}</p>
        <p class="qa-ref"><strong>Evidencia / Rutas:</strong> <code>${esc(refs)}</code></p>
      </article>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <title>OneITB23 — Paquete Maestro de Defensa (${esc(opts.version)})</title>
  <style>
    @page { size: A4; margin: 18mm 18mm 20mm 18mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Calibri, Arial, sans-serif;
      color: #0f172a;
      font-size: 10pt;
      line-height: 1.45;
      margin: 0;
      background: #ffffff;
    }
    .cover {
      page-break-after: always;
      min-height: 250mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1.5pt solid #1e3a8a;
      border-radius: 6pt;
      padding: 18mm 14mm;
    }
    .logos { display: flex; justify-content: space-between; align-items: center; gap: 16pt; }
    .logos img { mix-blend-mode: multiply; }
    .logos img.beltran { max-width: 58mm; height: auto; }
    .logos img.ba { max-width: 52mm; height: auto; }
    .cover-main { text-align: center; padding: 14mm 0; }
    .kicker { font-size: 9.5pt; letter-spacing: 0.08em; text-transform: uppercase; color: #1d4ed8; font-weight: 700; margin-bottom: 8pt; }
    h1 { font-size: 22pt; color: #0f172a; margin: 0 0 10pt; line-height: 1.2; }
    .lead { font-size: 11.5pt; color: #334155; margin: 0 auto 16pt; max-width: 135mm; }
    .meta-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-top: 10pt; }
    .meta-table td { padding: 5pt 8pt; border-bottom: 0.6pt solid #cbd5e1; text-align: left; }
    .meta-table td:first-child { font-weight: 700; color: #1e3a8a; width: 42%; }
    .section-title {
      page-break-before: always;
      border-bottom: 2pt solid #1e3a8a;
      padding-bottom: 4pt;
      margin: 0 0 12pt;
      color: #1e3a8a;
      font-size: 14pt;
    }
    .card, .speech-block, .qa-item {
      break-inside: avoid;
      border: 0.7pt solid #cbd5e1;
      border-left: 3pt solid #1d4ed8;
      border-radius: 4pt;
      padding: 8pt 10pt;
      margin-bottom: 9pt;
      background: #f8fafc;
    }
    .speech-block { border-left-color: #0f766e; background: #ffffff; }
    .qa-item { border-left-color: #0369a1; background: #ffffff; }
    .card-head, .speech-head { display: flex; align-items: center; gap: 8pt; margin-bottom: 4pt; }
    .card-head h3, .speech-head h4 { margin: 0; font-size: 11pt; color: #0f172a; }
    .badge, .badge-alt {
      display: inline-block;
      padding: 1.5pt 6pt;
      border-radius: 3pt;
      font-size: 8pt;
      font-weight: 700;
      color: #ffffff;
      background: #1e3a8a;
      white-space: nowrap;
    }
    .badge-alt { background: #0f766e; }
    .subtitle { margin: 2pt 0 6pt; font-style: italic; color: #334155; }
    .pills { display: flex; flex-wrap: wrap; gap: 4pt; margin-bottom: 6pt; }
    .pill { background: #dbeafe; color: #1e3a8a; padding: 1.5pt 6pt; border-radius: 10pt; font-size: 8.5pt; font-weight: 600; }
    .node { background: #e2e8f0; color: #0f172a; padding: 1pt 5pt; border-radius: 3pt; font-size: 8.5pt; }
    .arrow { color: #64748b; font-weight: 700; }
    .meta-grid { font-size: 8.8pt; display: grid; gap: 3pt; color: #1e293b; }
    .cue { margin: 3pt 0; font-size: 8.8pt; color: #0f766e; }
    .spoken { margin: 4pt 0 0; text-align: justify; }
    .qa-q { font-weight: 700; font-size: 10pt; margin-bottom: 4pt; color: #0f172a; }
    .qa-a { margin: 0 0 4pt; text-align: justify; }
    .qa-ref { margin: 0; font-size: 8.5pt; color: #475569; }
    code { font-family: Consolas, monospace; font-size: 8.3pt; background: #e2e8f0; padding: 0.5pt 3pt; border-radius: 2pt; }
    .footer-note { font-size: 8pt; color: #475569; border-top: 0.6pt solid #cbd5e1; padding-top: 6pt; text-align: center; }
  </style>
</head>
<body>
  <section class="cover">
    <div class="logos">
      <img class="beltran" src="${logoBeltran}" alt="Instituto Tecnológico Beltrán" />
      <img class="ba" src="${logoBa}" alt="Dirección General de Cultura y Educación" />
    </div>
    <div class="cover-main">
      <div style="text-align:center;margin-bottom:10pt;"><img src="${logoOneItb}" alt="OneITB23" style="height:40pt;width:auto;" /></div>
      <div class="kicker">Práctica Profesionalizante III · TSAS · ISFT N.° 197</div>
      <h1>OneITB23 — Paquete Maestro de Defensa Oral</h1>
      <p class="lead">Compendio operativo unificado para la mesa evaluadora: síntesis de las ${data.slides.length} diapositivas, guion cronometrado de exposición (22–25 min) y banco de ${data.qa.length} preguntas y respuestas técnicas con trazabilidad directa al código fuente.</p>
      <table class="meta-table">
        <tr><td>Alumnos</td><td><strong>Díaz, Francisco Agustín</strong>; Díaz, Leandro Dante; Enríquez, Rodrigo</td></tr>
        <tr><td>Mesa evaluadora</td><td>Saldivar, Sebastián Alfredo (presidente) · Benitez, Silvio Daniel (vocal)</td></tr>
        <tr><td>Mesa de examen</td><td>Viernes 11 de diciembre de 2026 · 18:00 a 22:00 · Tercer Turno Diciembre 2026 · PP3 Regular TN (ISFT N.° 197 Sede Avellaneda)</td></tr>
        <tr><td>Versión editorial</td><td>${esc(opts.version)}</td></tr>
        <tr><td>Ciclo lectivo</td><td>2026</td></tr>
      </table>
    </div>
    <div class="footer-note">OneITB23 — Práctica Profesionalizante III · ISFT N.° 197 Sede Avellaneda.</div>
  </section>

  <h2 class="section-title">1. Estructura y Notas de las ${data.slides.length} Diapositivas</h2>
  ${slidesHtml}

  <h2 class="section-title">2. Guion Cronometrado de Exposición (${data.speech.length} Bloques · 22–25 min)</h2>
  ${speechHtml}

  <h2 class="section-title">3. Banco Técnico de Preguntas y Respuestas (${data.qa.length} Ítems)</h2>
  ${qaHtml}
</body>
</html>`;
}

function main() {
  const opts = parseArgs(process.argv);
  if (!fs.existsSync(opts.input)) {
    throw new Error(`No existe defense-content.json en ${opts.input}`);
  }
  const data = JSON.parse(fs.readFileSync(opts.input, 'utf8'));
  if (!Array.isArray(data.slides) || data.slides.length !== 14) {
    throw new Error(`Se esperaban 14 diapositivas en defense-content.json, encontradas: ${data.slides?.length}`);
  }
  if (!Array.isArray(data.speech) || data.speech.length < 15) {
    throw new Error(`Bloques de guion insuficientes en defense-content.json: ${data.speech?.length}`);
  }
  if (!Array.isArray(data.qa) || data.qa.length < 20) {
    throw new Error(`Se esperaban al menos 20 Q&A en defense-content.json, encontrados: ${data.qa?.length}`);
  }
  if (!fs.existsSync(opts.chrome)) {
    throw new Error(`Chrome no encontrado en ${opts.chrome}`);
  }

  const html = buildHtml(data, opts);
  const summary = {
    mode: opts.dryRun ? 'DRY_RUN' : 'BUILD',
    version: opts.version,
    cutoffDate: opts.cutoffDate,
    sha: opts.sha,
    slides: data.slides.length,
    speechBlocks: data.speech.length,
    qaItems: data.qa.length,
    htmlBytes: Buffer.byteLength(html, 'utf8'),
    outPdf: opts.outPdf,
  };

  if (opts.dryRun) {
    console.log('MASTER_PACKET_DRY_RUN_PASS', JSON.stringify(summary, null, 2));
    return;
  }

  const tmpDir = path.join(REPO_ROOT, 'scratch');
  fs.mkdirSync(tmpDir, { recursive: true });
  const tmpHtml = path.join(tmpDir, 'master_packet_render.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');

  fs.mkdirSync(path.dirname(opts.outPdf), { recursive: true });
  execFileSync(
    opts.chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--print-to-pdf=${opts.outPdf}`,
      '--no-pdf-header-footer',
      `file:///${tmpHtml.replace(/\\/g, '/')}`,
    ],
    { stdio: 'pipe' }
  );

  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(opts.outPdf)).digest('hex');
  console.log('MASTER_PACKET_BUILD_PASS', JSON.stringify({ ...summary, sha256 }, null, 2));
}

main();
