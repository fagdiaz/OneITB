#!/usr/bin/env node
/**
 * OneITB — Compilador parametrizado de la memoria técnica.
 *
 * Uso:
 *   node scripts/docs-build/build-docx.mjs --version "3.0" --cutoff-date "Diciembre de 2026" --out-name "OneITB_Memoria_Tecnica_PP3_2026_v3_OFICIAL" [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const ENTREGA_DIR = path.join(REPO_ROOT, 'docs/entrega_final');
// La plantilla binaria conserva su nombre histórico en disco.
const REFERENCE_FILE = 'OneITB' + '23_Pandoc_Reference.docx';

function parseArgs(argv) {
  const args = {
    version: '',
    cutoffDate: '',
    outName: '',
    manifest: path.join(__dirname, 'figures.manifest.json'),
    input: path.join(ENTREGA_DIR, 'DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md'),
    maquetacion: path.join(ENTREGA_DIR, 'DOCUMENTO_MAQUETACION.md'),
    reference: path.join(ENTREGA_DIR, 'plantillas_y_memoria', REFERENCE_FILE),
    outDir: path.join(ENTREGA_DIR, 'salida'),
    pandoc: '',
    dryRun: false,
  };
  let explicitMaquetacion = false;
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') { args.dryRun = true; continue; }
    const val = argv[i + 1];
    if (a === '--version') { args.version = val; i += 1; }
    else if (a === '--cutoff-date') { args.cutoffDate = val; i += 1; }
    else if (a === '--out-name') { args.outName = val; i += 1; }
    else if (a === '--manifest') { args.manifest = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--input') { args.input = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--maquetacion') { args.maquetacion = path.resolve(REPO_ROOT, val); explicitMaquetacion = true; i += 1; }
    else if (a === '--out-dir') { args.outDir = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--reference') { args.reference = path.resolve(REPO_ROOT, val); i += 1; }
    else if (a === '--pandoc') { args.pandoc = val; i += 1; }
    else { throw new Error(`Argumento desconocido: ${a}`); }
  }
  const defaultOutDir = path.join(ENTREGA_DIR, 'salida');
  if (!explicitMaquetacion && path.resolve(args.outDir) !== path.resolve(defaultOutDir)) {
    args.maquetacion = path.join(args.outDir, `${args.outName}.maquetacion.md`);
  }
  if (!args.version || !args.cutoffDate || !args.outName) {
    throw new Error('Parámetros obligatorios: --version, --cutoff-date y --out-name');
  }
  return args;
}

function resolvePandoc(explicit) {
  if (explicit) return explicit;
  const localAppData = process.env.LOCALAPPDATA || '';
  const fallback = path.join(localAppData, 'Pandoc', 'pandoc.exe');
  try {
    execFileSync('pandoc', ['--version'], { stdio: 'pipe' });
    return 'pandoc';
  } catch {
    if (fs.existsSync(fallback)) return fallback;
    throw new Error('Pandoc no encontrado en PATH ni en %LOCALAPPDATA%\\Pandoc\\pandoc.exe');
  }
}

const PAGE_BREAK = '[PAGE_BREAK]';

function formatApaFigure(fig) {
  const parts = [];
  if (fig.landscape) parts.push('[LANDSCAPE_START]');
  else if (fig.pageBreakBefore) parts.push(PAGE_BREAK);
  parts.push(`**${fig.id}**`);
  parts.push(`*${fig.title}*`);
  parts.push(`![${fig.title}](${fig.path}){width=${fig.widthIn}in}`);
  parts.push(`*Nota.* ${fig.nota}`);
  if (fig.description) parts.push(fig.description);
  if (fig.landscape) parts.push('[LANDSCAPE_END]');
  else if (fig.pageBreakAfter) parts.push(PAGE_BREAK);
  return parts.join('\n\n');
}

function main() {
  const opts = parseArgs(process.argv);
  const pandocBin = resolvePandoc(opts.pandoc);
  const manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));

  // 1. Pre-flight: validar existencia de todos los recursos referenciados en el manifiesto
  const missingAssets = [];
  for (const key of ['beltran', 'baEducacion', 'oneitb']) {
    if (!manifest.coverLogos[key]) {
      missingAssets.push(`coverLogos.${key} faltante en manifest`);
      continue;
    }
    const p = path.join(ENTREGA_DIR, manifest.coverLogos[key].path);
    if (!fs.existsSync(p)) missingAssets.push(manifest.coverLogos[key].path);
  }
  for (const fig of manifest.figures) {
    const p = path.join(ENTREGA_DIR, fig.path);
    if (!fs.existsSync(p)) missingAssets.push(`${fig.id}: ${fig.path}`);
  }
  if (!fs.existsSync(opts.input)) missingAssets.push(`Input MD: ${opts.input}`);
  if (!fs.existsSync(opts.reference)) missingAssets.push(`Reference DOCX: ${opts.reference}`);

  if (missingAssets.length > 0) {
    console.error('PREFLIGHT_ERROR: Faltan archivos requeridos:\n - ' + missingAssets.join('\n - '));
    process.exit(1);
  }

  // 2. Validar cumplimiento de ancho máximo del escudo Beltrán (<= 2.55 in para >=300 DPI)
  if (Number(manifest.coverLogos.beltran.widthIn) > 2.55) {
    console.error(`PREFLIGHT_ERROR: logo-beltran-oficial.jpg excede 2.55in (${manifest.coverLogos.beltran.widthIn}in -> <300 DPI).`);
    process.exit(1);
  }

  const bySlot = new Map(manifest.figures.map((f) => [f.slot, f]));
  const rawMd = fs.readFileSync(opts.input, 'utf8');
  let md = rawMd;

  // 3. Portada e índice automático, preservando Alcance y Resumen ejecutivo
  const coverRegex = /^# DOCUMENTO BASE DE PR[^\n]*\n[\s\S]*?(?=> \*\*Alcance de esta memoria\.)/i;
  if (!coverRegex.test(md)) {
    console.error('ANCHOR_ERROR: No se encontró el encabezado maestro / bloque de Alcance en DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md');
    process.exit(1);
  }

  const coverBlock = [
    `![](${manifest.coverLogos.beltran.path}){width=${manifest.coverLogos.beltran.widthIn}in} \u00A0\u00A0\u00A0 ![](${manifest.coverLogos.baEducacion.path}){width=${manifest.coverLogos.baEducacion.widthIn}in}`,
    '**INSTITUTO SUPERIOR DE FORMACIÓN TÉCNICA N.° 197**  \n**INSTITUTO TECNOLÓGICO BELTRÁN**',
    '**TECNICATURA SUPERIOR EN ANÁLISIS DE SISTEMAS**',
    '**PRÁCTICAS PROFESIONALIZANTES III**',
    `![](${manifest.coverLogos.oneitb.path}){width=${manifest.coverLogos.oneitb.widthIn}in}`,
    '**OneITB — Plataforma Web Integrada de Comunidad Académica,**  \n**Seguimiento y Empleabilidad**',
    'Memoria Técnica Integral y Manual de Usuario',
    '**Alumnos:** Díaz, Francisco Agustín; Díaz, Leandro Dante; Enríquez, Rodrigo',
    '**Presentador:** Díaz, Francisco Agustín',
    '**Mesa evaluadora:** Saldivar, Sebastián Alfredo (presidente) y Benitez, Silvio Daniel (vocal)',
    '**Mesa de examen:** Viernes 11 de diciembre de 2026 · 18:00 a 22:00 · Tercer Turno Diciembre 2026 (Prácticas Profesionalizantes III Regular TN · ISFT N.° 197 Sede Avellaneda)',
    '**Ciclo lectivo de cursada:** 2023 | **Año de presentación:** 2026',
    PAGE_BREAK,
    '**Índice General**',
    '[TOC_PLACEHOLDER]',
    PAGE_BREAK,
  ].join('\n\n');

  md = md.replace(coverRegex, coverBlock + '\n\n');
  // Retirar el índice manual estático del Markdown (reemplazado por el TOC nativo clickeable de Word)
  md = md.replace(/\*\*Índice\*\*[\s\S]*?(?=## 1\. PRESENTACI[OÓ]N GENERAL DEL PROYECTO)/i, '');
  md = md.replace(/^[ \t]*(?:\\newpage|\[PAGE_BREAK\])[ \t]*\r?$/gm, `\n${PAGE_BREAK}\n`);
  // Eliminar separadores horizontales Markdown '---' preservando líneas en blanco (evita colapsar encabezados)
  md = md.replace(/^[ \t]*---[ \t]*\r?$/gm, '');
  // Garantizar línea en blanco antes de cada encabezado Markdown (requerido por Pandoc blank_before_header)
  md = md.replace(/([^\r\n])\r?\n(#{1,4}\s+)/g, '$1\n\n$2');
  // Los saltos de capítulo (## 1. .. ## 8.) se aplican determinísticamente vía PageBreakBefore en finalize-word-pdf.ps1
  // evitando páginas en blanco dobles antes de §8 Referencias Bibliográficas.

  // 4. Sustitución declarativa de figuras: modo preferido FIGURE_SLOT (MOD-05B) o fallback legacy Mermaid
  const slotMarkerRegex = /<!--\s*FIGURE_SLOT:([a-z0-9-]+)\s*-->/gi;
  const hasExplicitSlots = slotMarkerRegex.test(md);
  slotMarkerRegex.lastIndex = 0;

  if (hasExplicitSlots) {
    const usedSlots = new Map();
    md = md.replace(slotMarkerRegex, (_match, rawSlot) => {
      const slot = rawSlot.trim().toLowerCase();
      const fig = bySlot.get(slot);
      if (!fig) {
        console.error(`ANCHOR_ERROR: FIGURE_SLOT desconocido en DOCUMENTO_BASE: "${slot}".`);
        process.exit(1);
      }
      usedSlots.set(slot, (usedSlots.get(slot) || 0) + 1);
      return formatApaFigure(fig);
    });

    const duplicates = [...usedSlots.entries()].filter(([, count]) => count > 1).map(([s, c]) => `${s} (x${c})`);
    const missingSlots = manifest.figures.map((f) => f.slot).filter((s) => !usedSlots.has(s));
    if (duplicates.length > 0 || missingSlots.length > 0) {
      if (duplicates.length > 0) {
        console.error(`ANCHOR_ERROR: FIGURE_SLOT duplicados: ${duplicates.join(', ')}`);
      }
      if (missingSlots.length > 0) {
        console.error(`ANCHOR_ERROR: Faltan FIGURE_SLOT declarados en figures.manifest.json (${missingSlots.length}): ${missingSlots.join(', ')}`);
      }
      process.exit(1);
    }

    // Gate anti-fuga de notas meta-editoriales en modo MOD-05B
    const leakedMeta = [
      /\*\*A\)\s*C[oó]digo Mermaid/i,
      /\*\*B\)\s*Descripci[oó]n descriptiva exhaustiva/i,
      /^>\s*Criterio de maquetaci[oó]n/im,
    ].filter((rx) => rx.test(md));
    if (leakedMeta.length > 0) {
      console.error(`BUILD_ERROR: Se detectaron ${leakedMeta.length} bloques meta-editoriales sin purgar en DOCUMENTO_BASE.`);
      process.exit(1);
    }
  } else {
    const mermaidBlocks = md.match(/```mermaid[\s\S]*?```/g) || [];
    const slotGroups = [
      [bySlot.get('infografia-institucional'), bySlot.get('interaccion-roles')],
      [bySlot.get('cu-estudiante'), bySlot.get('cu-profesor'), bySlot.get('cu-egresado')],
      [bySlot.get('cu-empleador')],
      [bySlot.get('cu-administracion')],
      [bySlot.get('sec-registro')],
      [bySlot.get('sec-login')],
      [bySlot.get('der-07a'), bySlot.get('der-07b'), bySlot.get('der-07c'), bySlot.get('clases-dominio')],
      [bySlot.get('arq-componentes')],
      [bySlot.get('arq-despliegue')],
      [bySlot.get('gantt')],
    ];

    if (mermaidBlocks.length !== slotGroups.length) {
      console.error(
        `ANCHOR_ERROR: Se esperaban ${slotGroups.length} bloques Mermaid en DOCUMENTO_BASE, pero se encontraron ${mermaidBlocks.length}.`
      );
      process.exit(1);
    }

    let groupIdx = 0;
    md = md.replace(/```mermaid[\s\S]*?```/g, () => {
      const group = slotGroups[groupIdx++];
      return group.map(formatApaFigure).join('\n\n');
    });

    // 5. Inserción de las interfaces de la fuente anterior sin FIGURE_SLOT
    const mockupAnchor = /(\*\*Landing pública y autenticación\.\*\*)/;
    if (!md.includes('assets/mockups/mockup-01-landing.png')) {
      if (!mockupAnchor.test(md)) {
        console.error('ANCHOR_ERROR: No se encontró el ancla de Interfaces de Usuario (**Landing pública y autenticación.**).');
        process.exit(1);
      }
      const mockupBlock = Array.from({ length: 10 }, (_, idx) => {
        const slot = `mockup-${String(idx + 1).padStart(2, '0')}`;
        return formatApaFigure(bySlot.get(slot));
      }).join('\n\n');
      md = md.replace(mockupAnchor, `${mockupBlock}\n\n$1`);
    }

    // 6. Inserción del Anexo §7.10 en la fuente anterior, antes de las referencias
    if (!md.includes('11-cronograma-macro-2023-2026.png')) {
      const refAnchor = /(## 8\. REFERENCIAS BIBLIOGR[ÁA]FICAS)/i;
      if (!refAnchor.test(md)) {
        console.error('ANCHOR_ERROR: No se encontró el encabezado ## 8. REFERENCIAS BIBLIOGRÁFICAS.');
        process.exit(1);
      }
      const annex710 = [
        '### 7.10 Anexo de Gestión del Proyecto (Cronograma Macro, Scrum y Red PERT)',
        formatApaFigure(bySlot.get('macro-2023-2026')),
        formatApaFigure(bySlot.get('scrum-2w')),
        formatApaFigure(bySlot.get('pert-critica')),
        PAGE_BREAK,
      ].join('\n\n');
      md = md.replace(refAnchor, `${annex710}\n\n$1`);
    }
  }

  // 7. Gate estricto: cero bloques mermaid remanentes y cero FIGURE_SLOT sin expandir
  const remainingMermaid = (md.match(/```mermaid/g) || []).length;
  const remainingSlots = (md.match(/<!--\s*FIGURE_SLOT:/gi) || []).length;
  if (remainingMermaid > 0 || remainingSlots > 0) {
    console.error(`BUILD_ERROR: Quedaron ${remainingMermaid} bloques Mermaid y ${remainingSlots} FIGURE_SLOT sin convertir.`);
    process.exit(1);
  }

  const outDocx = path.join(opts.outDir, `${opts.outName}.docx`);
  const summary = {
    mode: opts.dryRun ? 'DRY_RUN' : 'BUILD',
    version: opts.version,
    cutoffDate: opts.cutoffDate,
    pandocBin,
    manifestFigures: manifest.figures.length,
    remainingMermaid,
    maquetacionLines: md.split(/\r?\n/).length,
    outDocx,
  };

  if (opts.dryRun) {
    console.log('DRY_RUN_PASS', JSON.stringify(summary, null, 2));
    return;
  }

  fs.mkdirSync(opts.outDir, { recursive: true });
  fs.mkdirSync(path.dirname(opts.maquetacion), { recursive: true });
  fs.writeFileSync(opts.maquetacion, md, 'utf8');
  execFileSync(
    pandocBin,
    [
      opts.maquetacion,
      '--from=markdown-implicit_figures',
      '--to=docx',
      `--resource-path=${ENTREGA_DIR}`,
      `--reference-doc=${opts.reference}`,
      `--output=${outDocx}`,
    ],
    { stdio: 'inherit' }
  );

  console.log('BUILD_DOCX_PASS', JSON.stringify(summary, null, 2));
}

main();
