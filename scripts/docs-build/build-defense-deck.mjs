import { copyFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DEFENSE_DIR = path.join(REPO_ROOT, 'docs', 'academic', 'defense');
const OUTPUT = path.join(DEFENSE_DIR, 'OneITB-Defensa.pptx');
const COMPAT_OUTPUT = path.join(DEFENSE_DIR, 'OneITB23-Defensa.pptx');
const ASSET_ROOT = path.join(REPO_ROOT, 'docs', 'entrega_final');
const DEFENSE_ASSET_ROOT = path.join(DEFENSE_DIR, 'assets');
const PPTXGENJS_FALLBACK = 'C:\\Users\\Fran\\.gemini\\antigravity\\brain\\d51f306c-b29e-402e-a3f4-8ddcc107e29c\\scratch\\pptx-tools\\node_modules\\pptxgenjs';
const WIDTH = 40 / 3;
const HEIGHT = 7.5;
const LEFT = 0.55;
const RIGHT = 12.78;
const CONTENT_WIDTH = RIGHT - LEFT;
const TOP = 1.45;
const BOTTOM = 6.84;
const SLIDE_COUNT = 14;
const FONT = 'Segoe UI';
const FOOTER = 'OneITB · ISFT N.º 197 — Instituto Tecnológico Beltrán · Prácticas Profesionalizantes III';

// Paleta única clara: lienzo alabastro, azul marino institucional y acentos calmados (apta para proyector e impresión).
const LIGHT = {
  bg: 'F8FAFC', card: 'FFFFFF', line: 'CBD5E1', title: '0F294A', text: '334155',
  blue: '1D4ED8', cyan: '0284C7', teal: '0D9488', tealText: '0F766E', tealSoft: 'E6F7F5',
  sky: 'E0F2FE', skyText: '0369A1', amber: 'FEF3C7', amberText: 'B45309', paleBlue: 'EFF6FF',
  badge: 'DBEAFE', chrome: 'F1F5F9', inset: 'E2E8F0',
};
const SHADOW = { type: 'outer', color: '0F294A', opacity: 0.10, blur: 4, angle: 90, offset: 1.4 };

const ASSETS = {
  oneitb: ['assets/logo-oneitb.png', 456, 187],
  beltran: ['assets/logo-beltran-oficial.jpg', 772, 331],
  ba: ['assets/logo-ba-educacion.jpg', 1626, 381],
  infographic: ['assets/oneitb-infografia-v3.png', 2480, 3508],
  landing: ['assets/mockups/mockup-01-landing.png', 1024, 640],
  registration: ['assets/mockups/mockup-02-registro.png', 2400, 1540],
  feed: ['assets/mockups/mockup-03-feed.png', 1024, 640],
  profile: ['assets/mockups/mockup-05-perfil.png', 2880, 1800],
  cv: ['assets/mockups/mockup-05b-cv-ats-ejemplo.png', 2551, 3580],
  academic: ['assets/mockups/mockup-06-academico.png', 1024, 640],
  chat: ['assets/mockups/mockup-07-chat.png', 2720, 1700],
  jobs: ['assets/mockups/mockup-08-empleos.png', 1024, 640],
  applications: ['assets/mockups/mockup-09-postulaciones.png', 1024, 640],
  admin: ['assets/mockups/mockup-10-admin.png', 2240, 1480],
  themes: ['assets/mockups/mockup-11-temas-home.png', 2800, 1180],
  derFull: ['der-completo-proyeccion.png', 2200, 980, DEFENSE_ASSET_ROOT],
  components: ['diagramas/08-arquitectura-componentes.png', 2720, 1560],
  deployment: ['diagramas/09-arquitectura-despliegue.png', 2720, 1560],
};

// Las horas de las capturas se cubren con su color de fondo, en píxeles de origen.
const SCREEN_CLOCKS = {
  feed: [
    [352, 257, 34, 10, 'FDFDFD'], [366, 369, 34, 9, 'FDFDFD'],
    [366, 493, 34, 9, 'FDFDFD'], [342, 618, 34, 9, 'FDFDFD'],
  ],
  academic: [[411, 318, 34, 10, 'FDFDFD'], [659, 335, 30, 10, 'FEFEFE'], [404, 466, 30, 9, 'FDFDFD']],
  chat: [
    [1597, 441, 108, 20, 'FEFEFE'], [1917, 628, 108, 20, '155DFC'], [1597, 815, 108, 20, 'FEFEFE'],
    [1917, 1002, 108, 20, '155DFC'], [1564, 1149, 108, 20, 'FEFEFE'],
  ],
};

const SECTIONS = [
  'DEFENSA ACADÉMICA', 'PROPUESTA DE VALOR', 'EXPERIENCIA VISUAL', 'IDENTIDAD Y ROLES',
  'ARQUITECTURA', 'MODELO DE DATOS', 'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA',
  'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA', 'CALIDAD Y PRUEBAS',
  'DESPLIEGUE Y ALCANCE', 'CIERRE',
];
// El build final exige el DER; el dry run también permite validar la lámina antes de regenerarlo.
const PENDING_RENDER = new Set(['derFull']);
const PILL_COUNTS = new Map([[2, 4], [3, 3], [4, 3], [5, 3], [6, 4], [7, 3], [9, 3], [10, 3], [11, 3], [12, 3], [14, 2]]);
const FORBIDDEN_TERMS = /\u00a7|Elaboración propia|ROADMAP\.md|DEVELOPMENT_LOG|SpecKit|AGENTS\.md|Práctica Profesionalizante\s|OneITB(?:23)/iu;
const VISIBLE_TIME = /\b\d{1,2}:\d{2}\b/u;

function loadPptxGenJS() {
  const require = createRequire(import.meta.url);
  const candidates = [process.env.PPTXGENJS_PATH, 'pptxgenjs', PPTXGENJS_FALLBACK].filter(Boolean);
  for (const candidate of candidates) {
    let entry;
    try {
      entry = require.resolve(candidate);
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
      continue;
    }
    return require(entry);
  }
  throw new Error('No se encontró pptxgenjs. Instalalo en el entorno o indicá su ruta en PPTXGENJS_PATH.');
}

function imageDimensions(bytes) {
  const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature) && bytes.toString('ascii', 12, 16) === 'IHDR') {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    // Read the JPEG frame header before scan data, including progressive JPEGs.
    const frames = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
    let offset = 2;
    while (offset + 4 <= bytes.length && bytes[offset++] === 0xff) {
      while (bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) break;
      const length = bytes.readUInt16BE(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (frames.has(marker) && length >= 7) {
        return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
      }
      offset += length;
    }
  }
  throw new Error('Encabezado PNG o JPEG inválido.');
}

async function loadAssets(dryRun = false) {
  // loadAssets: ASSETS -> valida dimensiones -> mapa de imágenes con ratio
  const entries = await Promise.all(Object.entries(ASSETS).map(async ([key, [relativePath, width, height, root = ASSET_ROOT]]) => {
    const filePath = path.join(root, relativePath);
    try {
      const measured = imageDimensions(await readFile(filePath));
      if (measured[0] !== width || measured[1] !== height) {
        const dimensions = `dimensiones ${measured.join(' × ')}; se esperaban ${width} × ${height}`;
        if (dryRun && key === 'derFull' && measured[0] === 3200 && measured[1] === 1360) {
          console.warn(`Aviso (--dry-run): ${relativePath} conserva el render anterior (${dimensions}).`);
        } else {
          throw new Error(dimensions);
        }
      }
    } catch (error) {
      if (dryRun && error.code === 'ENOENT' && PENDING_RENDER.has(key)) {
        console.warn(`Aviso (--dry-run): ${relativePath} aún no fue renderizado; el build normal lo exige.`);
      } else {
        throw new Error(`${relativePath}: ${error.message}`, { cause: error });
      }
    }
    return [key, { key, filePath, ratio: width / height }];
  }));
  return Object.fromEntries(entries);
}

function requireRows(rows, field, columns, count) {
  if (!Array.isArray(rows) || (count !== undefined && rows.length !== count)) {
    throw new Error(`${field}: se esperaban ${count ?? 'varias'} filas.`);
  }
  for (const [index, row] of rows.entries()) {
    if (!Array.isArray(row) || row.length !== columns) {
      throw new Error(`${field}[${index}]: se esperaban ${columns} campos.`);
    }
  }
}

function validateContent(data) {
  requireRows(data.slides, 'slides', 7, SLIDE_COUNT);
  requireRows(data.speech, 'speech', 4);
  requireRows(data.qa, 'qa', 3, 20);
  const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
  const hasLabels = (value, count) => {
    const labels = value.split('|');
    return labels.length === count && labels.every(hasText);
  };
  data.slides.forEach((row, index) => {
    if (!row.slice(0, 6).every(hasText) || typeof row[6] !== 'string') {
      throw new Error(`Campos incompletos en la lámina ${index + 1}.`);
    }
    if (row.some((value) => FORBIDDEN_TERMS.test(value) || VISIBLE_TIME.test(value))) {
      throw new Error(`Texto fuera de pauta en slides[${index}].`);
    }
    const expected = PILL_COUNTS.get(index + 1);
    if (expected && !hasLabels(row[2], expected)) throw new Error(`Se esperaban ${expected} rótulos en la lámina ${index + 1}.`);
  });
  if (!hasLabels(data.slides[SLIDE_COUNT - 1][6], 4)) throw new Error('El cierre debe incluir cuatro pasos de demostración.');
  if (!data.qa.every((row) => row.every(hasText))) throw new Error('El banco de preguntas tiene campos vacíos.');

  const notes = Array.from({ length: SLIDE_COUNT }, () => []);
  let previousSlide = 0;
  let elapsed = 0;
  for (const [slideNumber, heading, cue, spoken] of data.speech) {
    if (!Number.isInteger(slideNumber) || slideNumber < 1 || slideNumber > SLIDE_COUNT || slideNumber < previousSlide
      || ![heading, cue, spoken].every(hasText) || FORBIDDEN_TERMS.test(`${heading} ${cue} ${spoken}`)) {
      throw new Error(`Bloque de guion inválido para la lámina ${slideNumber}.`);
    }
    const match = cue.match(/^Ritmo (\d{1,2}:\d{2})–(\d{1,2}:\d{2}) min\./u);
    if (!match) throw new Error(`Falta el ritmo del bloque de la lámina ${slideNumber}.`);
    const seconds = (value) => {
      const [min, sec] = value.split(':').map(Number);
      return sec < 60 ? min * 60 + sec : NaN;
    };
    const start = seconds(match[1]);
    const end = seconds(match[2]);
    if (start !== elapsed || !(end > start)) throw new Error(`Ritmo discontinuo en la lámina ${slideNumber}.`);
    notes[slideNumber - 1].push(`${heading}\n${cue}\n\n${spoken}`);
    previousSlide = slideNumber;
    elapsed = end;
  }
  if (notes.some((blocks) => blocks.length === 0) || elapsed < 22 * 60 || elapsed > 25 * 60) {
    throw new Error('El guion debe cubrir las 14 láminas y durar entre 22 y 25 minutos.');
  }
  return { notes, durationSeconds: elapsed };
}

function checkBounds({ x, y, w, h }, label) {
  if (![x, y, w, h].every(Number.isFinite) || Math.min(x, y, w, h) < 0
    || x + w > WIDTH + 1e-6 || y + h > HEIGHT + 1e-6) {
    throw new Error(`Elemento fuera de la diapositiva: ${label} (${x}, ${y}, ${w}, ${h}).`);
  }
}

function text(slide, value, box, options = {}) {
  if (typeof value !== 'string' || FORBIDDEN_TERMS.test(value) || VISIBLE_TIME.test(value)) {
    throw new Error(`Texto visible fuera de pauta: ${value}`);
  }
  checkBounds(box, value);
  slide?.addText(value, {
    ...box, fontFace: FONT, fontSize: 10.5, color: LIGHT.title, margin: 0, valign: 'top',
    ...options,
  });
}

function shape(slide, type, box, options) {
  checkBounds(box, type);
  slide?.addShape(type, { ...box, ...options });
}

function fill(slide, color, box, type = 'rect') {
  shape(slide, type, box, { line: { type: 'none' }, fill: { color } });
}

function rule(slide, color, x, y, w) {
  shape(slide, 'line', { x, y, w, h: 0 }, { line: { color, width: 0.6 } });
}

function panel(slide, box, theme, { border = theme.line, background = theme.card, shadow = true } = {}) {
  shape(slide, 'roundRect', box, {
    rectRadius: 0.14,
    line: { color: border, width: 0.8 },
    fill: { color: background },
    ...(shadow ? { shadow: { ...SHADOW } } : {}),
  });
}

function pill(slide, label, { x, y, w, h = 0.30 }, theme, { background = theme.badge, color = theme.blue, fontSize = 9 } = {}) {
  fill(slide, background, { x, y, w, h }, 'roundRect');
  text(slide, label, { x: x + 0.05, y, w: w - 0.10, h }, { color, fontSize, bold: true, align: 'center', valign: 'mid' });
}

function containedBox(ratio, { x, y, w, h }) {
  const imageWidth = Math.min(w, h * ratio);
  const imageHeight = imageWidth / ratio;
  return { x: x + (w - imageWidth) / 2, y: y + (h - imageHeight) / 2, w: imageWidth, h: imageHeight };
}

function addContainedImage(slide, imgPath, ratio, area) {
  const box = containedBox(ratio, area);
  checkBounds(box, imgPath);
  slide?.addImage({ path: imgPath, ...box });
  return box;
}

function addBrowserMockup(slide, imgPath, ratio, { x, y, w, h, url, caption }) {
  const theme = LIGHT;
  const padding = 0.12;
  const barHeight = 0.26;
  const captionHeight = caption ? 0.31 : 0;
  panel(slide, { x, y, w, h }, theme);
  fill(slide, theme.chrome, { x: x + padding, y: y + padding, w: w - 2 * padding, h: barHeight }, 'roundRect');
  ['EF4444', 'F59E0B', '10B981'].forEach((color, index) => {
    fill(slide, color, { x: x + 0.23 + 0.115 * index, y: y + padding + 0.09, w: 0.075, h: 0.075 }, 'ellipse');
  });
  pill(slide, url, { x: x + 0.67, y: y + padding + 0.025, w: w - 1.34, h: 0.21 }, theme, {
    background: theme.inset, color: theme.text, fontSize: 8,
  });
  const image = addContainedImage(slide, imgPath, ratio, {
    x: x + padding, y: y + padding + barHeight + 0.09, w: w - 2 * padding,
    h: h - 2 * padding - barHeight - 0.09 - captionHeight,
  });
  if (caption) {
    text(slide, caption, { x: x + 0.18, y: y + h - 0.34, w: w - 0.36, h: 0.21 }, {
      fontSize: 9.5, color: theme.text, bold: true, align: 'center',
    });
  }
  return image;
}

function addDiagramCard(slide, imgPath, ratio, { x, y, w, h, caption, padding = 0.14 }) {
  const captionHeight = caption ? 0.29 : 0;
  panel(slide, { x, y, w, h }, LIGHT);
  const image = addContainedImage(slide, imgPath, ratio, {
    x: x + padding, y: y + padding, w: w - 2 * padding, h: h - 2 * padding - captionHeight,
  });
  if (caption) {
    text(slide, caption, { x: x + 0.16, y: y + h - 0.33, w: w - 0.32, h: 0.21 }, {
      fontSize: 9.5, color: LIGHT.text, bold: true, align: 'center',
    });
  }
  return image;
}

function browser(slide, { key, filePath, ratio }, options) {
  const image = addBrowserMockup(slide, filePath, ratio, options);
  for (const [x, y, w, h, color] of SCREEN_CLOCKS[key] ?? []) {
    fill(slide, color, imageRegion(image, key, [x, y, w, h]));
  }
  return image;
}

function diagram(slide, { filePath, ratio }, options) {
  return addDiagramCard(slide, filePath, ratio, options);
}

function imageRegion(image, asset, [x, y, w, h]) {
  const [, width, height] = ASSETS[asset];
  return { x: image.x + image.w * x / width, y: image.y + image.h * y / height, w: image.w * w / width, h: image.h * h / height };
}

function normalizeRegistrationTitle(slide, image) {
  // Oculta el sufijo de la marca anterior dentro de la barra de la captura.
  fill(slide, '0F172A', imageRegion(image, 'registration', [110, 23, 27, 29]));
}

function normalizeCvCourse(slide, image) {
  // Corrige la denominación institucional del ejemplo sin modificar el PNG.
  const fragments = [
    ['Prácticas', [1970, 2527, 165, 41], [1970, 2510, 255, 75]],
    ['Profesionalizantes III.', [175, 2573, 373, 36], [175, 2557, 490, 73]],
  ];
  for (const [label, mask, box] of fragments) {
    fill(slide, 'FFFFFF', imageRegion(image, 'cv', mask));
    text(slide, label, imageRegion(image, 'cv', box), { color: '000000', fontSize: image.h * 72 * 40 / 3580, valign: 'mid' });
  }
}

function slideFrame(slide, number, [title, subtitle], theme) {
  if (slide) slide.background = { color: theme.bg };
  fill(slide, theme.blue, { x: 0, y: 0, w: WIDTH, h: 0.06 });
  pill(slide, SECTIONS[number - 1], { x: LEFT, y: 0.23, w: 2.44, h: 0.29 }, theme, { fontSize: 8.5 });
  text(slide, 'OneITB', { x: RIGHT - 1.35, y: 0.21, w: 1.35, h: 0.32 }, {
    color: theme.title, fontSize: 13, bold: true, align: 'right',
  });
  if (number !== 1) {
    text(slide, title, { x: LEFT, y: 0.60, w: CONTENT_WIDTH, h: 0.46 }, {
      color: theme.title, fontSize: 24, bold: true, objectName: 'Title',
    });
    text(slide, subtitle, { x: LEFT, y: 1.08, w: CONTENT_WIDTH, h: 0.24 }, {
      color: theme.text, fontSize: 11.5, objectName: 'Subtitle',
    });
  }
  rule(slide, theme.line, LEFT, 6.98, CONTENT_WIDTH);
  text(slide, FOOTER, { x: LEFT, y: 7.06, w: 10.75, h: 0.21 }, { color: theme.text, fontSize: 8.5 });
  text(slide, `${String(number).padStart(2, '0')} / ${SLIDE_COUNT}`, { x: RIGHT - 0.91, y: 7.06, w: 0.91, h: 0.21 }, {
    color: theme.title, fontSize: 9, bold: true, align: 'right',
  });
}

function detailCard(slide, { x, y, w, h }, title, body, { theme = LIGHT, accent = theme.blue, number, border, background } = {}) {
  panel(slide, { x, y, w, h }, theme, { border, background });
  const titleX = x + (number ? 0.71 : 0.24);
  if (number) {
    pill(slide, number, { x: x + 0.20, y: y + 0.19, w: 0.37, h: 0.29 }, theme);
  } else {
    fill(slide, accent, { x: x + 0.24, y: y + 0.19, w: 0.34, h: 0.035 });
  }
  text(slide, title, { x: titleX, y: y + 0.27, w: x + w - titleX - 0.18, h: 0.22 }, {
    color: theme.title, fontSize: 11, bold: true, objectName: 'Panel heading',
  });
  text(slide, body, { x: x + 0.24, y: y + 0.58, w: w - 0.48, h: h - 0.70 }, { color: theme.text });
}

function compactCard(slide, { x, y, w, h }, label, { theme = LIGHT, accent = theme.teal, fontSize = 10.5 } = {}) {
  panel(slide, { x, y, w, h }, theme);
  fill(slide, accent, { x: x + 0.13, y: y + (h - 0.13) / 2, w: 0.045, h: 0.13 });
  text(slide, label, { x: x + 0.25, y: y + 0.05, w: w - 0.34, h: h - 0.10 }, {
    color: theme.title, fontSize, bold: true, valign: 'mid',
  });
}

function evenlySpaced(labels, x, w, gap, render) {
  const columnWidth = (w - gap * (labels.length - 1)) / labels.length;
  labels.forEach((label, index) => render(label, x + (columnWidth + gap) * index, columnWidth, index));
}

function compactRow(slide, labels, y, h) {
  evenlySpaced(labels, LEFT, CONTENT_WIDTH, 0.16, (label, x, w) => compactCard(slide, { x, y, w, h }, label));
}

function detailStack(slide, cards, { x, y, w, h, gap = 0.15 }) {
  const rowHeight = (h - gap * (cards.length - 1)) / cards.length;
  cards.forEach(([title, body, options], index) => {
    detailCard(slide, { x, y: y + index * (rowHeight + gap), w, h: rowHeight }, title, body, options);
  });
}

function cover(slide, assets, [title, subtitle]) {
  // Barras institucionales: lateral azul y acento teal superior, sobre lienzo claro.
  fill(slide, LIGHT.blue, { x: 0, y: 0.06, w: 0.14, h: HEIGHT - 0.06 });
  fill(slide, LIGHT.teal, { x: 0, y: 0.06, w: 0.14, h: 1.20 });
  fill(slide, LIGHT.teal, { x: WIDTH - 3.2, y: 0, w: 3.2, h: 0.06 });
  const band = { x: LEFT, y: 0.67, w: CONTENT_WIDTH, h: 1.10 };
  panel(slide, band, LIGHT);
  const logoSlots = [[assets.beltran, 0.84, 1.64], [assets.oneitb, 2.81, 1.65], [assets.ba, 4.80, 2.34]];
  for (const [{ filePath, ratio }, x, w] of logoSlots) {
    addContainedImage(slide, filePath, ratio, { x, y: 0.88, w, h: 0.68 });
  }
  shape(slide, 'line', { x: 7.42, y: 0.93, w: 0, h: 0.58 }, { line: { color: LIGHT.line, width: 0.7 } });
  text(slide, 'ISFT N.º 197 · PRÁCTICAS PROFESIONALIZANTES III', { x: 7.68, y: 0.99, w: 4.78, h: 0.45 }, {
    fontSize: 10.5, color: LIGHT.title, bold: true, valign: 'mid', align: 'center',
  });
  fill(slide, LIGHT.teal, { x: LEFT, y: 2.04, w: 0.60, h: 0.045 });
  text(slide, title, { x: LEFT, y: 2.20, w: 5.85, h: 0.72 }, { fontSize: 38, bold: true, color: LIGHT.title, objectName: 'Title' });
  text(slide, subtitle, { x: LEFT, y: 2.98, w: 5.72, h: 0.60 }, { color: LIGHT.blue, fontSize: 14.5, bold: true, objectName: 'Subtitle' });
  text(slide, 'De la cursada al primer empleo en un único ecosistema institucional', { x: LEFT, y: 3.72, w: 5.72, h: 0.47 }, {
    color: LIGHT.text, fontSize: 11, italic: true,
  });
  const box = { x: LEFT, y: 4.33, w: 5.85, h: 2.23 };
  panel(slide, box, LIGHT);
  fill(slide, LIGHT.blue, { x: LEFT + 0.12, y: box.y + 0.16, w: 0.05, h: box.h - 0.32 });
  const lines = [
    ['Autores', 'Díaz, Francisco Agustín; Díaz, Leandro Dante; Enríquez, Rodrigo'],
    ['Presentador', 'Díaz, Francisco Agustín'],
    ['Ciclo lectivo de cursada', '2023  |  Año de presentación 2026'],
    ['Mesa de examen', 'Viernes 11 de diciembre de 2026 · 18 h a 22 h'],
  ];
  for (const [index, [label, value]] of lines.entries()) {
    const y = 4.49 + index * 0.49;
    text(slide, label, { x: 0.77, y, w: 5.40, h: 0.16 }, { fontSize: 8.5, bold: true, color: LIGHT.tealText });
    text(slide, value, { x: 0.77, y: y + 0.18, w: 5.40, h: 0.24 }, { color: LIGHT.title, fontSize: 10.5 });
  }
  browser(slide, assets.landing, { x: 6.65, y: 2.00, w: 6.10, h: 4.56, url: 'oneitb.edu.ar', caption: 'Inicio público de la plataforma' });
}

function valueProposition(slide, assets, meta) {
  detailCard(slide, { x: LEFT, y: TOP, w: 7.60, h: 1.31 }, 'El problema',
    'Consultas y archivos dispersos entre chats, sin historial de postulaciones ni moderación auditable.', { background: 'EFF6FF' });
  text(slide, 'La solución OneITB', { x: LEFT, y: 2.99, w: 7.60, h: 0.28 }, { fontSize: 13, bold: true });
  const details = [
    'Las consultas tienen un lugar por carrera y materia.', 'Cada candidatura conserva el CV que recibió la empresa.',
    'Las empresas validadas publican vacantes para la comunidad.', 'La mensajería privada se integra con permisos y moderación.',
  ];
  meta[2].split('|').forEach((heading, index) => {
    const x = LEFT + (index % 2) * 3.88;
    const y = 3.36 + Math.floor(index / 2) * 1.62;
    detailCard(slide, { x, y, w: 3.72, h: 1.46 }, heading, details[index], { accent: index % 2 ? LIGHT.teal : LIGHT.blue });
  });
  diagram(slide, assets.infographic, { x: 8.58, y: TOP, w: 4.20, h: BOTTOM - TOP, caption: 'Infografía institucional de OneITB' });
}

function themes(slide, assets, meta) {
  pill(slide, 'Modo Claro · Clean Tech', { x: 2.45, y: TOP, w: 2.85 }, LIGHT);
  pill(slide, 'Modo Oscuro · Tech Noir', { x: 8.04, y: TOP, w: 2.85 }, LIGHT, { background: LIGHT.sky, color: LIGHT.skyText });
  diagram(slide, assets.themes, { x: 1.14, y: 1.86, w: 11.05, h: 4.42 });
  compactRow(slide, meta[2].split('|'), 6.39, 0.45);
}

function identity(slide, assets, meta) {
  const roles = meta[2].split('|');
  detailStack(slide, [
    [roles[0], 'Comunidad y perfil profesional. El seguimiento académico acompaña la cursada.'],
    [roles[1], 'Acompaña consultas y gestiona comisiones dentro de las carreras asignadas.', { accent: LIGHT.cyan }],
    [roles[2], 'Gestionan vacantes, moderación y administración institucional según su rol.', { accent: LIGHT.teal }],
  ], { x: LEFT, y: TOP, w: 6.05, h: 3.52, gap: 0.12 });
  detailCard(slide, { x: LEFT, y: 5.11, w: 6.05, h: 1.73 }, 'Autenticación y alta pública',
    'Cuenta local con BCrypt + JWT. SSO con Microsoft Entra ID mediante OAuth 2.0 + PKCE.\nRegistro público exclusivo para estudiantes, con anti-enumeración y limitación de tasa.',
    { background: 'EFF6FF' });
  const image = browser(slide, assets.registration, { x: 6.93, y: TOP, w: 5.85, h: 4.48, url: 'oneitb.edu.ar/login', caption: 'Ingreso institucional y registro de estudiantes' });
  normalizeRegistrationTitle(slide, image);
  compactCard(slide, { x: 6.93, y: 6.07, w: 5.85, h: 0.77 },
    'La interfaz ayuda a navegar. El servidor autoriza cada operación.');
}

function architecture(slide, assets, meta) {
  diagram(slide, assets.components, { x: LEFT, y: TOP, w: 8.05, h: BOTTOM - TOP, caption: 'Diagrama de componentes de OneITB' });
  const layers = meta[2].split('|');
  detailStack(slide, [
    ['Frontend', layers[0]],
    ['API y dominio', layers[1], { accent: LIGHT.cyan }],
    ['Datos y binarios', layers[2], { accent: LIGHT.teal }],
  ], { x: 8.90, y: TOP, w: 3.88, h: BOTTOM - TOP });
}

function dataModel(slide, assets) {
  // Métricas y reglas -> cinta superior de una línea -> máxima altura para el DER.
  const metrics = [
    ['39 entidades', 1.65],
    ['67 FKs (Restrict salvo 1)', 2.82],
    ['38 migraciones (0 pendientes)', 3.17],
    ['RowVersion · Borrado lógico · Catálogo acotado', 4.43],
  ];
  let x = 0.42;
  for (const [label, w] of metrics) {
    pill(slide, label, { x, y: 1.44, w, h: 0.34 }, LIGHT, { fontSize: 10.5 });
    x += w + 0.14;
  }
  diagram(slide, assets.derFull, { x: 0.42, y: 1.86, w: 12.49, h: 5.04, padding: 0.04 });
}

function showcasePair(slide, first, second, labels) {
  browser(slide, first[0], { x: LEFT, y: TOP, w: 5.95, h: 4.43, url: first[1], caption: first[2] });
  browser(slide, second[0], { x: RIGHT - 5.95, y: TOP, w: 5.95, h: 4.43, url: second[1], caption: second[2] });
  compactRow(slide, labels, 6.05, 0.79);
}

function community(slide, assets, meta) {
  showcasePair(slide, [assets.feed, 'oneitb.edu.ar/feed', 'Muro por carrera y materia'],
    [assets.academic, 'oneitb.edu.ar/academico', 'Comisiones, notas y constancias'], meta[2].split('|'));
}

function professionalProfile(slide, assets) {
  browser(slide, assets.profile, { x: LEFT, y: TOP, w: 7.25, h: 4.27, url: 'oneitb.edu.ar/perfil', caption: 'Perfil de Martín Alejandro Gómez' });
  detailCard(slide, { x: LEFT, y: 5.83, w: 7.25, h: 1.01 }, 'Snapshot inmutable (JobApplicationCv)',
    'Al postularse se congela una proyección versionada. La empresa conserva el CV que recibió.', { background: 'EFF6FF', border: '93C5FD' });
  const image = diagram(slide, assets.cv, { x: 8.13, y: TOP, w: 4.65, h: BOTTOM - TOP, caption: 'CV en PDF A4, preparado para filtros ATS' });
  normalizeCvCourse(slide, image);
}

function jobs(slide, assets, meta) {
  showcasePair(slide, [assets.jobs, 'oneitb.edu.ar/empleos', 'Vacantes aprobadas'],
    [assets.applications, 'oneitb.edu.ar/empleos/mis-ofertas', 'Seguimiento de postulaciones'], meta[2].split('|'));
}

function showcaseWithDetails(slide, asset, url, caption, cards) {
  browser(slide, asset, { x: LEFT, y: TOP, w: 7.30, h: BOTTOM - TOP, url, caption });
  detailStack(slide, cards, { x: 8.18, y: TOP, w: 4.60, h: BOTTOM - TOP });
}

function chat(slide, assets, meta) {
  const headings = meta[2].split('|');
  showcaseWithDetails(slide, assets.chat, 'oneitb.edu.ar/chat', 'Chat privado de Martín Alejandro Gómez y Lucía Fernández', [
    [headings[0], 'Mensajes y avisos llegan a la identidad destinataria.', { number: '01' }],
    [headings[1], 'Fuera de wwwroot. /api/message-attachments/{id} autoriza a los participantes y admite solicitudes Range.', { number: '02', accent: LIGHT.cyan }],
    [headings[2], 'BroadcastChannel y sessionEpoch sincronizan el cierre de sesión y la purga de la caché de Apollo.', { number: '03', accent: LIGHT.teal }],
  ]);
}

function moderation(slide, assets, meta) {
  const headings = meta[2].split('|');
  showcaseWithDetails(slide, assets.admin, 'oneitb.edu.ar/admin', 'Tablero de administración y moderación', [
    [headings[0], 'La BD valida el par (CommentId, InquiryId) y limita los reportes pendientes duplicados.'],
    [headings[1], 'La resolución queda registrada con protección de la identidad del denunciante.', { accent: LIGHT.cyan }],
    [headings[2], 'Carreras, materias, comisiones, usuarios y empleadores en el panel.', { accent: LIGHT.teal }],
  ]);
}

function quality(slide, _assets, meta) {
  // meta[2] -> tres columnas KPI + pruebas relevantes -> banda de trazabilidad del corte
  const metrics = meta[2].split('|');
  const columns = [
    ['Frontend', 'Vitest · 72 suites', LIGHT.blue, [
      'Aislamiento de sesión entre pestañas: BroadcastChannel y purga total de la caché Apollo al salir.',
      'Bloqueo de rutas por rol: Estudiante y Profesor no acceden a vistas de Empleador ni de Administración.',
      'Chat WebSocket que se recupera al reconectar sin duplicar mensajes y vista previa del CV ATS.',
    ]],
    ['Backend', 'xUnit · Release', LIGHT.teal, [
      'Casos negativos de seguridad y pertenencia: EmployerId, alcance de Profesor por carrera y privacidad sin acceso por follow unilateral.',
      'Descarga autenticada de adjuntos privados con HTTP 206 (Range) y rechazo a terceros.',
      'Integridad de denuncias (CommentId, InquiryId), borrado lógico social y proyección inmutable JobApplicationCv.',
    ]],
    ['Concurrencia SQL', 'SQL Server 2022 · suite separada', LIGHT.cyan, [
      'Escrituras simultáneas de calificaciones: RowVersion rechaza el conflicto en lugar de pisar notas.',
      'Idempotencia bajo carga: índices únicos filtrados impiden postulaciones o reportes duplicados en carreras reales.',
      'Consistencia transaccional sobre SQL Server 2022 real, con 38 migraciones y 0 cambios pendientes.',
    ]],
  ];
  evenlySpaced(columns, LEFT, CONTENT_WIDTH, 0.18, ([name, runner, accent, bullets], x, w, index) => {
    panel(slide, { x, y: TOP, w, h: 4.63 }, LIGHT);
    fill(slide, accent, { x: x + 0.22, y: TOP + 0.22, w: 0.40, h: 0.05 });
    text(slide, name, { x: x + 0.22, y: TOP + 0.34, w: w - 0.44, h: 0.26 }, { fontSize: 12, bold: true });
    text(slide, metrics[index], { x: x + 0.22, y: TOP + 0.62, w: w - 0.44, h: 0.70 }, { color: accent, fontSize: 34, bold: true });
    text(slide, runner, { x: x + 0.22, y: TOP + 1.36, w: w - 0.44, h: 0.24 }, { color: LIGHT.text, fontSize: 10.5, bold: true });
    rule(slide, LIGHT.line, x + 0.22, TOP + 1.74, w - 0.44);
    bullets.forEach((line, row) => {
      const y = TOP + 1.88 + row * 0.85;
      fill(slide, accent, { x: x + 0.22, y: y + 0.06, w: 0.07, h: 0.07 });
      text(slide, line, { x: x + 0.40, y, w: w - 0.62, h: 0.80 }, { color: LIGHT.text, fontSize: 10.5 });
    });
  });
  panel(slide, { x: LEFT, y: 6.20, w: CONTENT_WIDTH, h: 0.64 }, LIGHT, { border: LIGHT.teal, background: LIGHT.tealSoft });
  text(slide, 'Línea base recertificada sobre un mismo corte limpio (c629460): 837 pruebas de regresión core + 11 pruebas reales de concurrencia SQL reportadas por separado.',
    { x: LEFT + 0.25, y: 6.30, w: CONTENT_WIDTH - 0.50, h: 0.44 }, { color: LIGHT.title, fontSize: 10.5, bold: true, valign: 'mid' });
}

function deployment(slide, assets) {
  diagram(slide, assets.deployment, { x: LEFT, y: TOP, w: 6.55, h: BOTTOM - TOP, caption: 'Despliegue de la aplicación y dependencias externas' });
  detailStack(slide, [
    ['Verificado en esta entrega',
      'Registro público de estudiantes con anti-enumeración y limitación de tasa.\nAlcance docente por carrera y privacidad protegida ante el seguimiento unilateral.\nCosto de BCrypt calibrado.',
      { accent: LIGHT.teal, border: '0D9488', background: LIGHT.tealSoft }],
    ['Abierto para producción pública externa',
      'Autorización por objeto en /uploads/{file}. Los adjuntos de chat usan entrega privada.\nTLS y certificados en destino, observabilidad centralizada y validación real de SMTP, Redis, Cloudinary, tenant Entra ID y escaneo antimalware.',
      { accent: LIGHT.amberText, border: 'D97706', background: LIGHT.amber }],
  ], { x: 7.43, y: TOP, w: 5.35, h: BOTTOM - TOP });
}

function scopeCard(slide, { x, y, w, h }, title, body, accent) {
  panel(slide, { x, y, w, h }, LIGHT);
  fill(slide, accent, { x: x + 0.20, y: y + 0.15, w: 0.34, h: 0.035 });
  text(slide, title, { x: x + 0.20, y: y + 0.24, w: w - 0.40, h: 0.22 }, { fontSize: 10.5, bold: true, objectName: 'Panel heading' });
  text(slide, body, { x: x + 0.20, y: y + 0.50, w: w - 0.40, h: h - 0.58 }, { color: LIGHT.text, fontSize: 9.5 });
}

function closing(slide, _assets, meta) {
  // Izquierda: alcance 117/117 desglosado en seis bloques. Derecha: hoja de ruta de la demo y cierre.
  const leftW = 6.45;
  panel(slide, { x: LEFT, y: TOP, w: leftW, h: 1.30 }, LIGHT, { border: LIGHT.blue, background: LIGHT.paleBlue });
  text(slide, 'Alcance funcional 117 / 117 — Qué incluye realmente', { x: LEFT + 0.24, y: TOP + 0.14, w: leftW - 0.48, h: 0.26 }, {
    color: LIGHT.tealText, fontSize: 11, bold: true,
  });
  text(slide, '117 / 117', { x: LEFT + 0.24, y: TOP + 0.44, w: 3.40, h: 0.76 }, { color: LIGHT.blue, fontSize: 44, bold: true });
  text(slide, '100 % del alcance acordado, cerrado ítem por ítem', { x: LEFT + 3.70, y: TOP + 0.56, w: leftW - 3.94, h: 0.56 }, {
    color: LIGHT.title, fontSize: 12.5, bold: true, valign: 'mid',
  });
  const pillars = [
    ['Identidad y acceso', 'Login local BCrypt + JWT, SSO Entra ID (PKCE) y 6 roles con RBAC en servidor.', LIGHT.blue],
    ['Comunidad académica', 'Muro por carrera y materia, respuestas, likes y recursos docentes.', LIGHT.teal],
    ['Seguimiento y cursada', 'Comisiones, inscripciones, calificaciones con RowVersion y constancias.', LIGHT.cyan],
    ['Perfil y CV ATS', 'Perfil estructurado, PDF A4 optimizado y snapshot inmutable JobApplicationCv.', LIGHT.blue],
    ['Bolsa laboral B2B', 'Aprobación de empleadores, vacantes curadas y seguimiento de postulaciones.', LIGHT.teal],
    ['Tiempo real y gobierno', 'Chat WebSocket, adjuntos HTTP 206, moderación auditable y panel admin.', LIGHT.cyan],
  ];
  const gridTop = TOP + 1.30 + 0.14;
  const gap = 0.12;
  const cardW = (leftW - 0.15) / 2;
  const cardH = (BOTTOM - gridTop - 2 * gap) / 3;
  pillars.forEach(([title, body, accent], index) => {
    const x = LEFT + (index % 2) * (cardW + 0.15);
    const y = gridTop + Math.floor(index / 2) * (cardH + gap);
    scopeCard(slide, { x, y, w: cardW, h: cardH }, title, body, accent);
  });

  const rightX = LEFT + leftW + 0.25;
  const rightW = RIGHT - rightX;
  panel(slide, { x: rightX, y: TOP, w: rightW, h: 3.65 }, LIGHT);
  fill(slide, LIGHT.blue, { x: rightX, y: TOP + 0.20, w: 0.06, h: 0.30 });
  text(slide, 'Hoja de ruta de la demostración en vivo', { x: rightX + 0.26, y: TOP + 0.20, w: rightW - 0.50, h: 0.30 }, {
    fontSize: 14, bold: true, objectName: 'Panel heading',
  });
  meta[6].split('|').forEach((label, index) => {
    const y = TOP + 0.72 + index * 0.72;
    pill(slide, String(index + 1).padStart(2, '0'), { x: rightX + 0.26, y: y + 0.08, w: 0.44, h: 0.34 }, LIGHT, { color: LIGHT.blue });
    text(slide, label, { x: rightX + 0.88, y, w: rightW - 1.14, h: 0.50 }, { fontSize: 11, bold: true, valign: 'mid' });
    if (index < 3) rule(slide, LIGHT.line, rightX + 0.26, y + 0.61, rightW - 0.52);
  });
  evenlySpaced(meta[2].split('|'), rightX, rightW, 0.15, (label, x, w, index) => {
    compactCard(slide, { x, y: TOP + 3.80, w, h: 0.66 }, label, { accent: index ? LIGHT.cyan : LIGHT.teal, fontSize: 9.5 });
  });
  panel(slide, { x: rightX, y: TOP + 4.60, w: rightW, h: BOTTOM - TOP - 4.60 }, LIGHT, { border: LIGHT.blue, background: LIGHT.paleBlue });
  text(slide, 'Muchas gracias — Quedo a disposición de la mesa evaluadora.', {
    x: rightX + 0.25, y: TOP + 4.68, w: rightW - 0.50, h: BOTTOM - TOP - 4.76,
  }, { fontSize: 13, bold: true, align: 'center', valign: 'mid' });
}

const DRAW_SLIDE = [cover, valueProposition, themes, identity, architecture, dataModel, community, professionalProfile,
  jobs, chat, moderation, quality, deployment, closing];

async function main() {
  const flags = process.argv.slice(2);
  if (flags.length > 1 || flags.some((flag) => flag !== '--dry-run')) throw new Error('Uso: node scripts/docs-build/build-defense-deck.mjs [--dry-run]');
  const dryRun = flags.includes('--dry-run');
  const contentPath = path.join(DEFENSE_DIR, 'defense-content.json');
  const data = JSON.parse(await readFile(contentPath, 'utf8'));
  const { notes, durationSeconds } = validateContent(data);
  const assets = await loadAssets(dryRun);

  let pptx;
  if (!dryRun) {
    const PptxGenJS = loadPptxGenJS();
    pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'Díaz, Francisco Agustín · Díaz, Leandro Dante · Enríquez, Rodrigo';
    pptx.company = 'ISFT N.º 197 — Instituto Tecnológico Beltrán';
    pptx.subject = 'Defensa de Prácticas Profesionalizantes III';
    pptx.title = 'OneITB — Defensa académica';
    pptx.lang = 'es-AR';
    pptx.theme = { headFontFace: FONT, bodyFontFace: FONT, lang: 'es-AR' };
  }

  data.slides.forEach((meta, index) => {
    const number = index + 1;
    const slide = pptx?.addSlide();
    slideFrame(slide, number, meta, LIGHT);
    DRAW_SLIDE[index](slide, assets, meta);
    const note = [`Lámina ${number} — ${meta[0]}`, meta[4], ...notes[index], `Referencias: ${meta[5]}`].join('\n\n');
    slide?.addNotes(note);
  });

  if (pptx) {
    await pptx.writeFile({ fileName: OUTPUT, compression: true });
    await copyFile(OUTPUT, COMPAT_OUTPUT);
  }
  console.log(JSON.stringify({ mode: dryRun ? 'DRY_RUN' : 'BUILD', slides: data.slides.length, images: Object.keys(assets).length,
    speechBlocks: data.speech.length, notes: notes.length, durationSeconds, qaItems: data.qa.length,
    pptx: OUTPUT, compatibilityPptx: COMPAT_OUTPUT }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
