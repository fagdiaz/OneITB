#!/usr/bin/env node
/**
 * OneITB — Generador reproducible del Paquete Maestro de Defensa.
 * Genera un PDF A4 editorial determinista directamente desde docs/academic/defense/defense-content.json
 * mediante HTML imprimible + Chrome Headless (--print-to-pdf), alineado con la Memoria Técnica v3.7:
 * marca OneITB, denominación académica oficial, métricas recertificadas y brechas abiertas explícitas.
 *
 * Uso:
 *   node scripts/docs-build/build-master-packet.mjs --cutoff-date "Diciembre de 2026" [--sha "<SHA>"] [--version "<etiqueta>"] [--dry-run]
 *
 * --version es opcional y solo se informa en el resumen de consola; no se imprime en el documento.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFENSE_DIR = path.join(REPO_ROOT, 'docs/academic/defense');
const ENTREGA_ASSETS = path.join(REPO_ROOT, 'docs/entrega_final/assets');
const SLIDE_COUNT = 18;
const SPEECH_MINUTES = 24;

// Línea base técnica publicada en la Memoria Técnica v3.7 (cifras recertificadas sobre un mismo commit limpio).
const BASELINE_ROWS = [
  ['Memoria técnica y manual de usuario', '86 páginas A4 y 31 figuras (infografía institucional, DER en 3 láminas legibles y comparativa de los temas Clean Tech y Tech Noir), con diseño apto para impresión doble faz y anillado.'],
  ['Alcance funcional', '117/117 ítems del alcance acordado (100 %).'],
  ['Modelo de datos', '39 entidades, 67 claves foráneas (Restrict salvo una cascada, borrado lógico social y sin propiedades sombra) y 38 migraciones de EF Core.'],
  ['Pruebas automatizadas core', '837/837: 417 de backend con xUnit en Release y 420 de frontend con Vitest en 72 suites.'],
  ['Concurrencia en SQL Server (por separado)', '11/11 en GOB12SqlConcurrency: edición simultánea de notas, reenvíos de mensajes y consumo único de adjuntos.'],
  ['Corte técnico recertificado', 'c629460 para la regresión core y la ejecución separada de concurrencia SQL.'],
  ['Roles persistidos', 'Administrador, Moderador, Profesor, Estudiante, Egresado y Empleador.'],
  ['Tecnologías', '.NET 8, Entity Framework Core 8.0.6, HotChocolate 14.2.0 y SQL Server 2022; React 18, Apollo Client 3.7, Vite 8 y Tailwind CSS 4.'],
];

const REMEDIATED_ITEMS = [
  'Registro público institucional solo para estudiantes, con respuestas que no revelan si la cuenta existe y límite de solicitudes.',
  'Alcance del rol Profesor acotado por carrera.',
  'Privacidad de perfiles: seguir a una persona de forma unilateral no otorga acceso a un perfil privado.',
  'Costo de BCrypt calibrado con un benchmark verificado.',
];

const OPEN_ITEMS = [
  'GAP-FILE-01 · Entrega de archivos en /uploads/{file} sin autorización por objeto (los adjuntos de mensajería privada sí usan el endpoint autenticado /api/message-attachments/{attachmentId}).',
  'GAP-INFRA-01 · TLS y certificados en el destino real de despliegue.',
  'GAP-OPS-01 · Observabilidad centralizada de producción.',
  'PR-01 a PR-04 y PR-06 a PR-07 · SMTP, Redis gestionado, Cloudinary, tenant de Microsoft Entra ID, alertas operativas y escaneo antimalware/CDR.',
];

// Documentación incluida en el repositorio de entrega (Tabla 10 de la Memoria Técnica v3.7).
const DELIVERY_DOCS = [
  ['README.md', 'Presentación del proyecto, requisitos de entorno y puntos de entrada.'],
  ['docs/audit/RUNBOOK_DEV.md', 'Instalación, configuración, validación y recuperación del entorno local.'],
  ['docs/project_docs/BRANCHING_STRUCTURE.md', 'Ramas, versiones y cortes de entrega.'],
  ['docs/project_docs/architecture-and-design.md', 'Componentes, modelo de datos, integraciones y brechas abiertas.'],
  ['docs/project_docs/scope-and-requirements.md', 'Alcance, permisos, requerimientos y exclusiones.'],
];

function parseArgs(argv) {
  const args = {
    version: '',
    cutoffDate: '',
    sha: 'PENDIENTE-SHA-LIMPIO',
    input: path.join(DEFENSE_DIR, 'defense-content.json'),
    outPdf: path.join(DEFENSE_DIR, 'OneITB-Paquete-maestro.pdf'),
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
  if (!args.cutoffDate) {
    throw new Error('Parámetro obligatorio: --cutoff-date');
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
  const infografia = toDataUri(path.join(ENTREGA_ASSETS, 'oneitb-infografia-v3.png'), 'image/png');

  const slidesHtml = data.slides.map((s, idx) => {
    const [title, subtitle, pills, visual, notes, refs, nodes] = s;
    const pillList = String(pills || '').split('|').filter(Boolean).map((p) => `<span class="pill">${esc(p)}</span>`).join('');
    const nodeList = String(nodes || '').split('|').filter(Boolean).map((n) => `<span class="node">${esc(n)}</span>`).join(' <span class="arrow">→</span> ');
    const flowLabel = idx === SLIDE_COUNT - 2 ? 'Recorrido de la demo' : 'Flujo';
    const flowHtml = nodeList ? `<div><strong>${flowLabel}:</strong> ${nodeList}</div>` : '';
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

  const baselineRowsHtml = BASELINE_ROWS.map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`).join('');
  const remediatedHtml = REMEDIATED_ITEMS.map((t) => `<li>${esc(t)}</li>`).join('');
  const openHtml = OPEN_ITEMS.map((t) => `<li>${esc(t)}</li>`).join('');
  const deliveryDocsHtml = DELIVERY_DOCS.map(([doc, purpose]) => `<tr><td><code>${esc(doc)}</code></td><td>${esc(purpose)}</td></tr>`).join('');

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <title>OneITB — Paquete Maestro de Defensa Oral</title>
  <style>
    @page { size: A4; margin: 18mm 18mm 20mm 18mm; }
    @page { @bottom-center { content: "OneITB · Paquete Maestro de Defensa · Página " counter(page) " de " counter(pages); font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 8pt; color: #64748b; } }
    @page :first { @bottom-center { content: none; } }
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
      break-after: page;
      page-break-after: always;
      min-height: 250mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1.5pt solid #1e3a8a;
      border-radius: 6pt;
      padding: 14mm 12mm;
    }
    .logos { display: flex; justify-content: space-between; align-items: center; gap: 16pt; }
    .logos img { mix-blend-mode: multiply; }
    .logos img.beltran { max-width: 58mm; height: auto; }
    .logos img.ba { max-width: 52mm; height: auto; }
    .cover-main { text-align: center; padding: 8mm 0; }
    .cover-brand { text-align: center; margin-bottom: 10pt; }
    .cover-brand img { height: 40pt; width: auto; }
    .kicker { font-size: 9.5pt; letter-spacing: 0.08em; text-transform: uppercase; color: #1d4ed8; font-weight: 700; margin-bottom: 8pt; }
    h1 { font-size: 22pt; color: #0f172a; margin: 0 0 10pt; line-height: 1.2; }
    .lead { font-size: 11pt; color: #334155; margin: 0 auto 14pt; max-width: 140mm; }
    .meta-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-top: 8pt; }
    .meta-table td { padding: 5pt 8pt; border-bottom: 0.6pt solid #cbd5e1; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 8.8pt; line-height: 1.32; margin-top: 4pt; }
    .data-table td { padding: 3.2pt 6pt; border-bottom: 0.6pt solid #cbd5e1; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
    .meta-table tr, .data-table tr { break-inside: avoid; }
    .meta-table td:first-child { font-weight: 700; color: #1e3a8a; width: 34%; }
    .data-table td:first-child { font-weight: 700; color: #1e3a8a; width: 34%; }
    .data-table.docs td:first-child { width: 44%; font-weight: 400; }
    .section-title {
      break-before: page;
      page-break-before: always;
      break-after: avoid;
      border-bottom: 2pt solid #1e3a8a;
      padding-bottom: 4pt;
      margin: 0 0 12pt;
      color: #1e3a8a;
      font-size: 14pt;
    }
    .sub-title { break-after: avoid; margin: 8pt 0 2pt; color: #0f172a; font-size: 10.2pt; }
    .card, .speech-block, .qa-item {
      break-inside: avoid;
      page-break-inside: avoid;
      border: 0.7pt solid #cbd5e1;
      border-left: 3pt solid #1d4ed8;
      border-radius: 4pt;
      padding: 8pt 10pt;
      margin-bottom: 9pt;
      background: #f8fafc;
    }
    .speech-block { border-left-color: #0f766e; background: #ffffff; }
    .qa-item { border-left-color: #0369a1; background: #ffffff; }
    .card-head, .speech-head { display: flex; align-items: center; gap: 8pt; margin-bottom: 4pt; break-after: avoid; }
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
    .meta-grid > div { overflow-wrap: anywhere; }
    .cue { margin: 3pt 0; font-size: 8.8pt; color: #0f766e; }
    .spoken { margin: 4pt 0 0; text-align: justify; hyphens: auto; }
    .qa-q { font-weight: 700; font-size: 10pt; margin-bottom: 4pt; color: #0f172a; }
    .qa-a { margin: 0 0 4pt; text-align: justify; hyphens: auto; }
    .qa-ref { margin: 0; font-size: 8.5pt; color: #475569; overflow-wrap: anywhere; }
    .gap-list { margin: 2pt 0 0; padding-left: 15pt; font-size: 8.8pt; line-height: 1.32; }
    .gap-list li { margin-bottom: 2pt; break-inside: avoid; overflow-wrap: anywhere; }
    .infografia-page { margin: 0; break-before: page; page-break-before: always; break-inside: avoid; text-align: center; }
    .infografia-page img { display: block; margin: 0 auto; width: auto; height: auto; max-width: 100%; max-height: 236mm; }
    .infografia-page figcaption { margin-top: 6pt; font-size: 8.5pt; color: #475569; }
    code { font-family: Consolas, monospace; font-size: 8.3pt; background: #e2e8f0; padding: 0.5pt 3pt; border-radius: 2pt; overflow-wrap: anywhere; }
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
      <div class="cover-brand"><img src="${logoOneItb}" alt="OneITB" /></div>
      <div class="kicker">Prácticas Profesionalizantes III · Tecnicatura Superior en Análisis de Sistemas</div>
      <h1>OneITB — Paquete Maestro de Defensa Oral</h1>
      <p class="lead">Compendio operativo para la mesa evaluadora: línea base técnica, síntesis de las ${data.slides.length} diapositivas, guion cronometrado de exposición (${SPEECH_MINUTES} min) y banco de ${data.qa.length} preguntas y respuestas técnicas con trazabilidad al código fuente.</p>
      <table class="meta-table">
        <tr><td>Institución</td><td>Instituto Superior de Formación Técnica N.º 197 — Instituto Tecnológico Beltrán (Sede Avellaneda)</td></tr>
        <tr><td>Espacio curricular</td><td>Prácticas Profesionalizantes III</td></tr>
        <tr><td>Autores</td><td>Díaz, Francisco Agustín; Díaz, Leandro Dante; Enríquez, Rodrigo</td></tr>
        <tr><td>Presentador</td><td>Díaz, Francisco Agustín</td></tr>
        <tr><td>Mesa evaluadora</td><td>Saldivar, Sebastián Alfredo (presidente) · Benitez, Silvio Daniel (vocal)</td></tr>
        <tr><td>Mesa de examen</td><td>Viernes 11 de diciembre de 2026 · 18:00–22:00 · Tercer Turno Diciembre 2026 · Prácticas Profesionalizantes III Regular TN · ISFT N.º 197 Sede Avellaneda</td></tr>
        <tr><td>Ciclo / Año</td><td>Ciclo lectivo de cursada: 2023 | Año de presentación: 2026</td></tr>
        <tr><td>Corte documental</td><td>${esc(opts.cutoffDate)}</td></tr>
      </table>
    </div>
    <div class="footer-note">OneITB — Prácticas Profesionalizantes III · ISFT N.º 197 Sede Avellaneda.</div>
  </section>

  <h2 class="section-title">1. Línea Base Técnica y Alcance de lo Afirmado</h2>
  <table class="data-table">${baselineRowsHtml}</table>
  <h3 class="sub-title">Remediado y verificado</h3>
  <ul class="gap-list">${remediatedHtml}</ul>
  <h3 class="sub-title">Abierto para un despliegue público productivo</h3>
  <ul class="gap-list">${openHtml}</ul>
  <p class="qa-ref">La defensa se realiza en un entorno controlado. La apertura al público requiere validar estos puntos en el entorno de destino.</p>
  <h3 class="sub-title">Documentación incluida en el repositorio de entrega</h3>
  <table class="data-table docs">${deliveryDocsHtml}</table>
  <figure class="infografia-page">
    <img src="${infografia}" alt="Infografía institucional de OneITB" />
    <figcaption>Infografía institucional de OneITB (Figura 1 de la Memoria Técnica).</figcaption>
  </figure>

  <h2 class="section-title">2. Estructura y Notas de las ${data.slides.length} Diapositivas</h2>
  ${slidesHtml}

  <h2 class="section-title">3. Guion Cronometrado de Exposición (${data.speech.length} Bloques · ${SPEECH_MINUTES} min)</h2>
  ${speechHtml}

  <h2 class="section-title">4. Banco Técnico de Preguntas y Respuestas (${data.qa.length} Ítems)</h2>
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
  if (!Array.isArray(data.slides) || data.slides.length !== SLIDE_COUNT) {
    throw new Error(`Se esperaban ${SLIDE_COUNT} diapositivas en defense-content.json, encontradas: ${data.slides?.length}`);
  }
  if (!Array.isArray(data.speech) || data.speech.length !== SLIDE_COUNT
      || !data.speech.every((block, index) => block?.[0] === index + 1)) {
    throw new Error(`Se esperaba un bloque de guion por cada una de las ${SLIDE_COUNT} diapositivas en orden.`);
  }
  if (!Array.isArray(data.qa) || data.qa.length !== 20) {
    throw new Error(`Se esperaban 20 Q&A en defense-content.json, encontrados: ${data.qa?.length}`);
  }
  if (!opts.dryRun && !fs.existsSync(opts.chrome)) {
    throw new Error(`Chrome no encontrado en ${opts.chrome}`);
  }

  const html = buildHtml(data, opts);
  const summary = {
    mode: opts.dryRun ? 'DRY_RUN' : 'BUILD',
    version: opts.version || null,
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

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oneitb-master-packet-'));
  const tmpHtml = path.join(tmpDir, 'master_packet_render.html');
  try {
    fs.writeFileSync(tmpHtml, html, 'utf8');
    fs.mkdirSync(path.dirname(opts.outPdf), { recursive: true });
    execFileSync(
      opts.chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        `--user-data-dir=${path.join(tmpDir, 'chrome-profile')}`,
        `--print-to-pdf=${opts.outPdf}`,
        '--no-pdf-header-footer',
        pathToFileURL(tmpHtml).href,
      ],
      { stdio: 'pipe' }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }

  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(opts.outPdf)).digest('hex');
  console.log('MASTER_PACKET_BUILD_PASS', JSON.stringify({ ...summary, sha256 }, null, 2));
}

main();
