import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DEFENSE_DIR = path.join(REPO_ROOT, 'docs', 'academic', 'defense');
const OUTPUT = path.join(DEFENSE_DIR, 'OneITB-Defensa.pptx');
const ASSET_ROOT = path.join(REPO_ROOT, 'docs', 'entrega_final');
const DEFENSE_ASSET_ROOT = path.join(DEFENSE_DIR, 'assets');
const WIDTH = 40 / 3;
const HEIGHT = 7.5;
const LEFT = 0.55;
const RIGHT = 12.78;
const CONTENT_WIDTH = RIGHT - LEFT;
const TOP = 1.45;
const BOTTOM = 6.84;
const SLIDE_COUNT = 18;
const SPEECH_SECONDS = 24 * 60;
const FONT = 'Segoe UI';
const INSTITUTION = 'ISFT N.º 197 — Instituto Tecnológico Beltrán';
const COURSE = 'Prácticas Profesionalizantes III';
const EXAM_SCHEDULE = 'Viernes 11 de diciembre de 2026 · 18:00–22:00';
const AUTHORS = ['Díaz, Francisco Agustín', 'Díaz, Leandro Dante', 'Enríquez, Rodrigo'];
const FOOTER = `OneITB · ${INSTITUTION} · ${COURSE}`;

// Paleta única clara: lienzo alabastro, azul marino institucional y acentos calmados (apta para proyector e impresión).
const LIGHT = {
  bg: 'F8FAFC', card: 'FFFFFF', line: 'CBD5E1', title: '0F294A', text: '334155',
  blue: '1D4ED8', cyan: '0284C7', teal: '0D9488', tealText: '0F766E', tealSoft: 'F0FDF4',
  sky: 'E0F2FE', skyText: '0369A1', amber: 'FEF3C7', amberText: 'B45309', paleBlue: 'EFF6FF',
  badge: 'DBEAFE', chrome: 'F1F5F9', inset: 'E2E8F0',
};
const SHADOW = { type: 'outer', color: '0F294A', opacity: 0.10, blur: 4, angle: 90, offset: 1.4 };

const ASSETS = {
  oneitb: ['assets/logo-oneitb.png', 456, 187],
  oneitbHd: ['logo-oneitb-hd.png', 1860, 748, DEFENSE_ASSET_ROOT],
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
  'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA', 'MUESTRA DEL SISTEMA',
  'MUESTRA DEL SISTEMA', 'CALIDAD Y PRUEBAS', 'DESPLIEGUE',
  'ALCANCE OPERATIVO', 'DEMOSTRACIÓN', 'CIERRE',
];
const PILL_COUNTS = [3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 0];
const FORBIDDEN_TERMS = /\u00a7|Elaboración propia|ROADMAP\.md|DEVELOPMENT_LOG|SpecKit|AGENTS\.md|Práctica Profesionalizante\s|OneITB23|\bv3\.\d+\b|\b(?:ChatGPT|Codex|Gemini|Claude|OpenAI|Inteligencia artificial)\b/iu;
const VISIBLE_TIME = /\b\d{1,2}:\d{2}\b/u;
const slideGeometry = new WeakMap();

function loadPptxGenJS() {
  const require = createRequire(import.meta.url);
  const candidates = [process.env.PPTXGENJS_PATH, 'pptxgenjs'].filter(Boolean);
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

async function loadAssets() {
  // Activo de ASSETS -> valida dimensiones de origen -> conserva el ratio medido
  const entries = await Promise.all(Object.entries(ASSETS).map(async ([key, [relativePath, width, height, root = ASSET_ROOT]]) => {
    const filePath = path.join(root, relativePath);
    try {
      const measured = imageDimensions(await readFile(filePath));
      if (measured[0] !== width || measured[1] !== height) {
        throw new Error(`dimensiones ${measured.join(' × ')}; se esperaban ${width} × ${height}`);
      }
      return [key, { key, filePath, ratio: measured[0] / measured[1] }];
    } catch (error) {
      throw new Error(`${relativePath}: ${error.message}`, { cause: error });
    }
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
  requireRows(data.speech, 'speech', 4, SLIDE_COUNT);
  requireRows(data.qa, 'qa', 3, 20);
  const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
  const hasLabels = (value, count) => {
    const labels = value.length ? value.split('|') : [];
    return labels.length === count && labels.every(hasText);
  };
  data.slides.forEach((row, index) => {
    if (![row[0], row[1], ...row.slice(3, 6)].every(hasText)
      || typeof row[2] !== 'string' || typeof row[6] !== 'string') {
      throw new Error(`Campos incompletos en la lámina ${index + 1}.`);
    }
    if ([row[0], row[1], row[2], row[6]].some((value) => FORBIDDEN_TERMS.test(value) || VISIBLE_TIME.test(value))) {
      throw new Error(`Texto fuera de pauta en slides[${index}].`);
    }
    const expected = PILL_COUNTS[index];
    if (!hasLabels(row[2], expected)) throw new Error(`Se esperaban ${expected} rótulos en la lámina ${index + 1}.`);
  });
  if (!hasLabels(data.slides[16][6], 4)) throw new Error('La lámina 17 debe incluir cuatro pasos de demostración.');
  const { heading, accounts } = data.demoAccounts ?? {};
  requireRows(accounts, 'demoAccounts.accounts', 2, 6);
  if (!hasText(heading) || !accounts.every(([role, email]) =>
    hasText(role) && hasText(email) && /^[^\s@]+@itbeltran\.com\.ar$/u.test(email))
    || new Set(accounts.map(([role]) => role)).size !== accounts.length
    || new Set(accounts.map(([, email]) => email)).size !== accounts.length) {
    throw new Error('La lámina 17 debe incluir un encabezado y una cuenta local distinta por rol.');
  }
  if (data.slides[17][0] !== 'Muchas gracias' || data.slides[17][1] !== `${COURSE} · ${INSTITUTION}`
    || data.slides[17][6] !== '') {
    throw new Error('La lámina 18 debe estar dedicada al agradecimiento.');
  }
  const obsoleteCount = /\b(?:14 diapositivas|30 figuras)\b/iu;
  if (!data.qa.every((row) => row.every((value) => hasText(value) && !obsoleteCount.test(value)))) {
    throw new Error('El banco de preguntas tiene campos vacíos o cifras desactualizadas.');
  }

  const seconds = (value) => {
    const [min, sec] = value.split(':').map(Number);
    return sec < 60 ? min * 60 + sec : NaN;
  };
  let elapsed = 0;
  const notes = data.speech.map(([slideNumber, heading, cue, spoken], index) => {
    if (slideNumber !== index + 1 || ![heading, cue, spoken].every(hasText)
      || FORBIDDEN_TERMS.test(`${heading} ${cue} ${spoken}`)) {
      throw new Error(`Bloque de guion inválido para la lámina ${index + 1}.`);
    }
    const match = cue.match(/^Ritmo (\d{1,2}:\d{2})–(\d{1,2}:\d{2}) min\./u);
    if (!match) throw new Error(`Falta el ritmo del bloque de la lámina ${slideNumber}.`);
    const start = seconds(match[1]);
    const end = seconds(match[2]);
    if (start !== elapsed || !(end > start)) throw new Error(`Ritmo discontinuo en la lámina ${slideNumber}.`);
    elapsed = end;
    return `${heading}\n${cue}\n\n${spoken}`;
  });
  if (elapsed !== SPEECH_SECONDS) throw new Error('El guion debe durar exactamente 24 minutos.');
  return { notes, durationSeconds: elapsed };
}

function checkBounds({ x, y, w, h }, label) {
  if (![x, y, w, h].every(Number.isFinite) || Math.min(x, y, w, h) < 0
    || x + w > WIDTH + 1e-6 || y + h > HEIGHT + 1e-6) {
    throw new Error(`Elemento fuera de la diapositiva: ${label} (${x}, ${y}, ${w}, ${h}).`);
  }
}

function place(slide, kind, box, label) {
  // Elemento visible -> comprueba límites y cruces no intencionales -> registra caja
  checkBounds(box, label);
  const geometry = slideGeometry.get(slide);
  const peers = kind === 'panels' ? geometry.panels : [...geometry.text, ...geometry.images];
  const overlap = peers.find(({ x, y, w, h }) =>
    Math.min(x + w, box.x + box.w) - Math.max(x, box.x) > 1e-6
    && Math.min(y + h, box.y + box.h) - Math.max(y, box.y) > 1e-6);
  if (overlap) throw new Error(`Lámina ${geometry.number}: «${label}» se cruza con «${overlap.label}».`);
  geometry[kind].push({ ...box, label });
}

function text(slide, value, box, { small = false, ...options } = {}) {
  const fontSize = options.fontSize ?? 10.5;
  // El horario oficial es una hora de reloj. El ritmo de exposición va en las notas.
  if (typeof value !== 'string' || FORBIDDEN_TERMS.test(value)
    || VISIBLE_TIME.test(value.replace(EXAM_SCHEDULE, ''))) {
    throw new Error(`Texto visible fuera de pauta: ${value}`);
  }
  if (fontSize < (small ? 9.5 : 10.5)) throw new Error(`Tipografía demasiado pequeña: ${value}`);
  place(slide, 'text', box, value);
  slide.addText?.(value, {
    ...box, fontFace: FONT, fontSize, color: LIGHT.title, margin: 0, valign: 'top',
    ...options,
  });
}

function shape(slide, type, box, options) {
  checkBounds(box, type);
  slide.addShape?.(type, { ...box, ...options });
}

function fill(slide, color, box, type = 'rect') {
  shape(slide, type, box, { line: { type: 'none' }, fill: { color } });
}

function rule(slide, color, x, y, w) {
  shape(slide, 'line', { x, y, w, h: 0 }, { line: { color, width: 0.6 } });
}

function panel(slide, box, theme, { border = theme.line, background = theme.card, shadow = true } = {}) {
  place(slide, 'panels', box, 'tarjeta');
  shape(slide, 'roundRect', box, {
    rectRadius: 0.14,
    line: { color: border, width: 0.8 },
    fill: { color: background },
    ...(shadow ? { shadow: { ...SHADOW } } : {}),
  });
}

function pill(slide, label, { x, y, w, h = 0.30 }, theme, { background = theme.badge, color = theme.blue, fontSize = 9.5 } = {}) {
  fill(slide, background, { x, y, w, h }, 'roundRect');
  text(slide, label, { x: x + 0.05, y, w: w - 0.10, h }, { color, fontSize, small: true, bold: true, align: 'center', valign: 'mid' });
}

function containedBox(ratio, { x, y, w, h }) {
  const imageWidth = Math.min(w, h * ratio);
  const imageHeight = imageWidth / ratio;
  return { x: x + (w - imageWidth) / 2, y: y + (h - imageHeight) / 2, w: imageWidth, h: imageHeight };
}

function addContainedImage(slide, imgPath, ratio, area) {
  const box = containedBox(ratio, area);
  place(slide, 'images', box, path.basename(imgPath));
  slide.addImage?.({ path: imgPath, ...box });
  return box;
}

function addBrowserMockup(slide, imgPath, ratio, { x, y, w, h, url, caption }) {
  const theme = LIGHT;
  const padding = 0.12;
  const barHeight = 0.25;
  const captionHeight = caption ? 0.30 : 0;
  panel(slide, { x, y, w, h }, theme);
  fill(slide, theme.chrome, { x: x + padding, y: y + padding, w: w - 2 * padding, h: barHeight }, 'roundRect');
  [theme.line, theme.blue, theme.teal].forEach((color, index) => {
    fill(slide, color, { x: x + 0.23 + 0.115 * index, y: y + padding + 0.09, w: 0.075, h: 0.075 }, 'ellipse');
  });
  pill(slide, url, { x: x + 0.67, y: y + padding + 0.025, w: w - 1.34, h: 0.21 }, theme, {
    background: theme.inset, color: theme.text,
  });
  const image = addContainedImage(slide, imgPath, ratio, {
    x: x + padding, y: y + padding + barHeight + 0.09, w: w - 2 * padding,
    h: h - 2 * padding - barHeight - 0.09 - captionHeight,
  });
  if (caption) {
    text(slide, caption, { x: x + 0.18, y: y + h - 0.34, w: w - 0.36, h: 0.21 }, {
      fontSize: 10.5, color: theme.text, bold: true, align: 'center',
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
      fontSize: 10.5, color: LIGHT.text, bold: true, align: 'center',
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

function slideFrame(slide, number, [title, subtitle], theme) {
  slide.background = { color: theme.bg };
  if (number === SLIDE_COUNT) return;
  fill(slide, theme.blue, { x: 0, y: 0, w: WIDTH, h: 0.06 });
  const frameFontSize = number === 16 ? 10.5 : 9.5;
  pill(slide, SECTIONS[number - 1], { x: LEFT, y: 0.23, w: 2.44, h: 0.29 }, theme, { fontSize: frameFontSize });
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
  text(slide, FOOTER, { x: LEFT, y: 7.06, w: 10.75, h: 0.21 }, { color: theme.text, fontSize: frameFontSize, small: true });
  text(slide, `${String(number).padStart(2, '0')} / ${SLIDE_COUNT}`, { x: RIGHT - 0.91, y: 7.06, w: 0.91, h: 0.21 }, {
    color: theme.title, fontSize: frameFontSize, small: true, bold: true, align: 'right',
  });
}

function detailCard(slide, { x, y, w, h }, title, body, { accent = LIGHT.blue, border, background } = {}) {
  panel(slide, { x, y, w, h }, LIGHT, { border, background });
  fill(slide, accent, { x: x + 0.21, y: y + 0.15, w: 0.32, h: 0.035 });
  text(slide, title, { x: x + 0.21, y: y + 0.24, w: w - 0.42, h: 0.25 }, {
    fontSize: 11, bold: true, objectName: 'Panel heading',
  });
  text(slide, body, { x: x + 0.21, y: y + 0.54, w: w - 0.42, h: h - 0.63 }, { color: LIGHT.text });
}

function compactCard(slide, { x, y, w, h }, label, { theme = LIGHT, accent = theme.teal } = {}) {
  panel(slide, { x, y, w, h }, theme);
  fill(slide, accent, { x: x + 0.13, y: y + (h - 0.13) / 2, w: 0.045, h: 0.13 });
  text(slide, label, { x: x + 0.25, y: y + 0.05, w: w - 0.34, h: h - 0.10 }, {
    color: theme.title, bold: true, valign: 'mid',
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
    ['Autores', AUTHORS.join(' · ')],
    ['Presentador', AUTHORS[0]],
    ['Ciclo lectivo de cursada', '2023  |  Año de presentación 2026'],
    ['Mesa de examen', EXAM_SCHEDULE],
  ];
  for (const [index, [label, value]] of lines.entries()) {
    const y = 4.49 + index * 0.49;
    text(slide, label, { x: 0.77, y, w: 5.40, h: 0.20 }, { fontSize: 10.5, bold: true, color: LIGHT.tealText });
    text(slide, value, { x: 0.77, y: y + 0.22, w: 5.40, h: 0.24 }, { color: LIGHT.title, fontSize: 10.5 });
  }
  browser(slide, assets.landing, { x: 6.65, y: 2.00, w: 6.10, h: 4.56, url: 'oneitb.edu.ar', caption: 'Inicio público con ingreso, registro estudiantil y alta de empresas' });
}

function valueProposition(slide, assets, meta) {
  const headings = meta[2].split('|');
  const details = [
    'Las respuestas y los apuntes quedan en el hilo de su materia y se pueden volver a encontrar.',
    'El CV enviado queda asociado a la candidatura aunque el perfil cambie después.',
    'La validación de empresas da un origen identificable a las vacantes de la comunidad.',
    'El chat protege la conversación privada. Las denuncias del muro tienen seguimiento.',
  ];
  headings.forEach((heading, index) => {
    const x = LEFT + (index % 2) * 3.96;
    const y = 1.82 + Math.floor(index / 2) * 2.43;
    detailCard(slide, { x, y, w: 3.77, h: 2.18 }, heading, details[index], {
      accent: index % 2 ? LIGHT.teal : LIGHT.blue,
      background: index < 2 ? LIGHT.card : LIGHT.paleBlue,
    });
  });
  diagram(slide, assets.infographic, { x: 8.55, y: TOP, w: 4.23, h: BOTTOM - TOP, caption: 'Infografía institucional de OneITB' });
}

function themes(slide, assets, meta) {
  diagram(slide, assets.themes, { x: 1.88, y: TOP, w: 9.58, h: 4.15, padding: 0.08 });
  const bodies = [
    'Compará la lectura del texto y de los botones en ambos fondos.',
    'El navegador recupera el tema elegido al volver a abrir la app.',
    'Los botones, las tarjetas y la navegación ocupan el mismo lugar.',
  ];
  evenlySpaced(meta[2].split('|'), LEFT, CONTENT_WIDTH, 0.16, (title, x, w, index) => {
    detailCard(slide, { x, y: 5.75, w, h: 1.09 }, title, bodies[index]);
  });
}

function identity(slide, assets, meta) {
  const roles = meta[2].split('|');
  detailStack(slide, [
    [roles[0], 'Comparten consultas y completan su perfil. El Estudiante consulta el avance de la cursada.'],
    [roles[1], 'Responde consultas y gestiona comisiones de sus carreras asignadas.', { accent: LIGHT.cyan }],
    [roles[2], 'El Empleador gestiona vacantes propias, el Moderador atiende denuncias y el Administrador gestiona el catálogo y los roles.', { accent: LIGHT.teal }],
  ], { x: LEFT, y: TOP, w: 4.30, h: BOTTOM - TOP });
  const image = browser(slide, assets.registration, { x: 5.04, y: TOP, w: 7.74, h: 4.09, url: '/login  ·  /register',
    caption: 'Acceso con cuenta local o Microsoft 365 y alta pública solo para estudiantes institucionales' });
  normalizeRegistrationTitle(slide, image);
  detailCard(slide, { x: 5.04, y: 5.72, w: 7.74, h: 1.12 }, 'Autenticación y permisos',
    'Cuenta local con BCrypt y JWT. Microsoft Entra ID con PKCE. Cada acción protegida se valida en servidor.',
    { accent: LIGHT.teal, background: LIGHT.paleBlue });
}

function architecture(slide, assets, meta) {
  diagram(slide, assets.components, { x: LEFT, y: TOP, w: 8.70, h: BOTTOM - TOP, padding: 0.08 });
  const layers = meta[2].split('|');
  detailStack(slide, [
    [layers[0], 'Al abrir la bolsa, React muestra la vista y Apollo pide las vacantes activas a GraphQL.'],
    [layers[1], 'La API recibe la consulta. Los servicios aplican las reglas del dominio y verifican permisos.', { accent: LIGHT.cyan }],
    [layers[2], 'EF Core consulta o persiste datos en SQL Server. La API devuelve el resultado a Apollo.', { accent: LIGHT.teal }],
  ], { x: 9.43, y: TOP, w: 3.35, h: BOTTOM - TOP });
}

function dataModel(slide, assets) {
  // DER -> conserva 11,14 pulgadas de ancho -> tres guías de lectura al pie
  const width = 11.14;
  const height = width / assets.derFull.ratio;
  addContainedImage(slide, assets.derFull.filePath, assets.derFull.ratio,
    { x: (WIDTH - width) / 2, y: 1.36, w: width, h: height });
  compactRow(slide, [
    'Izq. identidad y empleo · Centro comunidad\nDer. cursada y auditoría',
    'Restrict protege las referencias.\nÚnica cascada de Accounts a Users.',
    'Borrado lógico conserva el contexto.\nRowVersion detecta ediciones en conflicto.',
  ], 6.42, 0.50);
}

function showcaseWithDetails(slide, asset, url, caption, headings, bodies) {
  browser(slide, asset, { x: LEFT, y: TOP, w: 8.45, h: BOTTOM - TOP, url, caption });
  const accents = [LIGHT.blue, LIGHT.cyan, LIGHT.teal];
  const cards = headings.map((title, index) => [title, bodies[index], { accent: accents[index] }]);
  detailStack(slide, cards, { x: 9.18, y: TOP, w: 3.60, h: BOTTOM - TOP });
}

function community(slide, assets, meta) {
  showcaseWithDetails(slide, assets.feed, '/feed', 'Compositor, consultas y respuestas del muro académico', meta[2].split('|'), [
    'Arriba se publica una consulta. Debajo se ven los hilos con su autor, materia y respuestas.',
    'Carrera y materia ayudan a encontrar el hilo. Su estado determina si sigue visible.',
    'Al retirar una publicación se conserva su referencia para consultas de moderación.',
  ]);
}

function academicTracking(slide, assets, meta) {
  showcaseWithDetails(slide, assets.academic, '/academico', 'Recursos de la materia y acceso a Progreso y notas', meta[2].split('|'), [
    'UserCareer acota las carreras del Profesor. El servidor comprueba además su asignación a la comisión.',
    'La pestaña Progreso y notas reúne la cursada por comisión y las calificaciones del período.',
    'Al emitir una constancia, el sistema vuelve a comprobar la regularidad vigente que figura en el registro institucional.',
  ]);
}

function professionalProfile(slide, assets, meta) {
  browser(slide, assets.profile, { x: LEFT, y: TOP, w: 7.27, h: 3.79, url: '/perfil', caption: 'Perfil editable de Martín Alejandro Gómez' });
  diagram(slide, assets.cv, { x: 8.00, y: TOP, w: 4.78, h: 3.79, padding: 0.08, caption: 'Ejemplo de PDF A4 con texto seleccionable para ATS' });
  const bodies = [
    'Martín incorpora nuevas habilidades y experiencias a su perfil.',
    'Al confirmar el envío, JobApplicationCv guarda el contenido versionado de esa candidatura.',
    'La empresa autorizada exporta el PDF A4 a partir del CV que recibió al momento de la postulación.',
  ];
  evenlySpaced(meta[2].split('|'), LEFT, CONTENT_WIDTH, 0.16, (title, x, w, index) => {
    detailCard(slide, { x, y: 5.40, w, h: 1.44 }, title, bodies[index], { accent: index === 2 ? LIGHT.teal : LIGHT.blue });
  });
}

function jobs(slide, assets, meta) {
  showcaseWithDetails(slide, assets.jobs, '/empleos', 'Vacantes activas de empresas habilitadas por la institución', meta[2].split('|'), [
    'La empresa pide el alta. La institución revisa la solicitud antes de habilitarle la publicación.',
    'La descripción orienta sobre el perfil o carrera. La ubicación indica si el puesto es remoto, híbrido o presencial.',
    'Revisar el origen de las ofertas reduce el ruido y el riesgo de avisos falsos.',
  ]);
}

function employerPortal(slide, assets, meta) {
  showcaseWithDetails(slide, assets.applications, '/empleos/mis-ofertas', 'Panel de candidaturas agrupadas por vacante', meta[2].split('|'), [
    'El servidor verifica EmployerId == actorId para modificar candidaturas de una oferta propia.',
    'Las candidaturas nacen Pendientes. El titular puede marcarlas como Revisadas o Rechazadas.',
    'El CV de cada candidatura sigue disponible aunque la persona edite después su perfil.',
  ]);
}

function chat(slide, assets, meta) {
  showcaseWithDetails(slide, assets.chat, '/chat', 'Conversación privada entre Martín y Lucía', meta[2].split('|'), [
    'La suscripción entrega el aviso a la identidad destinataria. SQL conserva el mensaje.',
    '/api/message-attachments/{id} verifica que seas participante. HTTP 206 entrega el rango solicitado.',
    'Al cerrar sesión se detienen los transportes y las suscripciones y se limpia la caché de Apollo.',
  ]);
}

function moderation(slide, assets, meta) {
  showcaseWithDetails(slide, assets.admin, '/admin', 'Panel de administración y moderación', meta[2].split('|'), [
    'SQL confirma que el comentario denunciado pertenece a la publicación indicada.',
    'La decisión queda registrada para revisión y la identidad del denunciante se protege.',
    'El panel permite mantener carreras, materias y comisiones, además de gestionar usuarios y roles.',
  ]);
}

function quality(slide, _assets, meta) {
  const metrics = meta[2].split('|');
  const columns = [
    ['Frontend', 'Vitest · 72 suites', LIGHT.blue, [
      'Cierre en una pestaña. Comprueba que las otras dejen de mostrar datos de la cuenta anterior.',
      'Guardas por rol. Comprueban que las vistas reservadas queden restringidas.',
      'Reconexión del chat. Comprueba que los mensajes del historial no se repitan.',
    ]],
    ['Backend', 'xUnit · Release', LIGHT.tealText, [
      'Pertenencia. Rechaza cambios en candidaturas ajenas y acceso docente fuera de su carrera.',
      'Adjuntos privados. Rechaza a terceros y entrega HTTP 206 a participantes con rango válido.',
      'CV versionado. Verifica que editar el perfil no cambie el contenido ya enviado.',
    ]],
    ['Concurrencia SQL real', 'SQL Server 2022 · GOB12SqlConcurrency', LIGHT.skyText, [
      'Calificaciones. RowVersion evita que dos ediciones simultáneas se pisen.',
      'Envíos repetidos. El mismo identificador recupera el mensaje original.',
      'Adjuntos privados. Dos envíos simultáneos no pueden consumir el mismo archivo.',
    ]],
  ];
  evenlySpaced(columns, LEFT, CONTENT_WIDTH, 0.18, ([name, runner, accent, bullets], x, w, index) => {
    panel(slide, { x, y: TOP, w, h: 4.60 }, LIGHT, { background: index === 2 ? LIGHT.paleBlue : LIGHT.card });
    fill(slide, accent, { x: x + 0.22, y: TOP + 0.22, w: 0.40, h: 0.05 });
    text(slide, name, { x: x + 0.22, y: TOP + 0.34, w: w - 0.44, h: 0.26 }, { fontSize: 12, bold: true, objectName: 'Panel heading' });
    text(slide, metrics[index], { x: x + 0.22, y: TOP + 0.62, w: w - 0.44, h: 0.70 }, { color: accent, fontSize: 34, bold: true });
    text(slide, runner, { x: x + 0.22, y: TOP + 1.36, w: w - 0.44, h: 0.24 }, { color: LIGHT.text, fontSize: 10.5, bold: true });
    rule(slide, LIGHT.line, x + 0.22, TOP + 1.74, w - 0.44);
    bullets.forEach((line, row) => {
      const y = TOP + 1.91 + row * 0.83;
      fill(slide, accent, { x: x + 0.22, y: y + 0.07, w: 0.07, h: 0.07 });
      text(slide, line, { x: x + 0.40, y, w: w - 0.62, h: 0.70 }, { color: LIGHT.text, fontSize: 11.5 });
    });
  });
  compactCard(slide, { x: LEFT, y: 6.20, w: CONTENT_WIDTH, h: 0.64 },
    'Corte c629460 · Regresión core 837/837 en el mismo SHA · Concurrencia SQL 11/11, ejecutada por separado');
}

function deployment(slide, assets, meta) {
  // Diagrama y rótulos -> dimensiona las tarjetas de lectura -> compone la topología.
  diagram(slide, assets.deployment, { x: LEFT, y: TOP, w: 7.84, h: BOTTOM - TOP, padding: 0.08 });
  const headings = meta[2].split('|');
  const cards = [
    [1.35, 'El navegador entra por el proxy seguro. GitHub Actions compila y prueba antes de publicar. Las claves se configuran en el servidor, fuera de Git.'],
    [0.94, 'NGINX sirve React y reenvía las solicitudes a la API .NET.'],
    [1.35, 'SQL Server guarda datos, Redis distribuye eventos y un volumen guarda archivos. Entra ID, Cloudinary y correo (SMTP) son servicios externos.'],
    [1.48, 'Inicio de sesión con PKCE y tokens (JWT)\nPermisos por rol (RBAC) en el servidor\nBorrado restringido (Restrict) y control RowVersion\nDescarga autenticada de adjuntos privados',
      { accent: LIGHT.teal, border: LIGHT.teal, background: LIGHT.tealSoft }],
  ];
  let y = TOP;
  cards.forEach(([h, body, options], index) => {
    detailCard(slide, { x: 8.57, y, w: RIGHT - 8.57, h }, headings[index], body, options);
    y += h + 0.09;
  });
}

function productionGaps(slide, _assets, meta) {
  // Brechas y compuertas de producción -> distribuye tres filas por grupo -> presenta los pendientes.
  const groups = [
    [
      ['GAP-FILE-01 · Archivos públicos sin permiso por objeto', 'Sumar control de acceso por archivo en /uploads/{file}. Los adjuntos del chat ya usan un canal privado autenticado.'],
      ['GAP-INFRA-01 · Cifrado de transporte (TLS) en destino', 'Configurar y verificar certificados digitales y conexiones seguras web (HTTPS) y en tiempo real (WSS) en el servidor definitivo.'],
      ['GAP-OPS-01 · Observabilidad centralizada', 'Unificar registros de actividad (logs), métricas de rendimiento y alertas operativas en producción.'],
    ],
    [
      ['PR-01 y PR-02 · Correo (SMTP) y memoria caché (Redis)', 'Validar el envío de correo institucional mediante el protocolo SMTP y la conexión con un servicio Redis administrado.'],
      ['PR-03 y PR-04 · Medios en nube (Cloudinary) e identidad (Entra ID)', 'Ambas integraciones ya están en el código. Falta probar Cloudinary con una cuenta productiva y validar Microsoft Entra ID en el entorno institucional.'],
      ['PR-06 y PR-07 · Operación continua y seguridad de archivos', 'Validar alertas ante fallos de almacenamiento e incorporar escaneo antimalware y desarmado y reconstrucción de archivos (CDR).'],
    ],
  ];
  evenlySpaced(meta[2].split('|'), LEFT, CONTENT_WIDTH, 0.20, (title, x, w, index) => {
    panel(slide, { x, y: TOP, w, h: 4.62 }, LIGHT);
    fill(slide, LIGHT.amber, { x: x + 0.22, y: TOP + 0.20, w: w - 0.44, h: 0.51 }, 'roundRect');
    text(slide, title, { x: x + 0.36, y: TOP + 0.32, w: w - 0.72, h: 0.27 },
      { color: LIGHT.amberText, fontSize: 14, bold: true, objectName: 'Panel heading' });
    groups[index].forEach(([label, body], row) => {
      const y = TOP + 0.85 + row * 1.27;
      text(slide, label, { x: x + 0.28, y, w: w - 0.56, h: 0.43 }, { fontSize: 12, bold: true });
      text(slide, body, { x: x + 0.28, y: y + 0.44, w: w - 0.56, h: 0.64 }, { color: LIGHT.text, fontSize: 11.5 });
      if (row < 2) rule(slide, LIGHT.line, x + 0.28, y + 1.15, w - 0.56);
    });
  });
  compactCard(slide, { x: LEFT, y: 6.23, w: CONTENT_WIDTH, h: 0.61 },
    'La defensa puede ejecutarse en el entorno controlado. Estos puntos delimitan la aceptación para producción pública.');
}

// Balance y cuentas locales -> ordena alcance, recorridos y accesos -> lámina de demostración
function balance(slide, _assets, meta, { heading, accounts }) {
  const leftW = 6.55;
  panel(slide, { x: LEFT, y: TOP, w: leftW, h: 0.83 }, LIGHT, { border: LIGHT.blue, background: LIGHT.paleBlue });
  text(slide, '117/117', { x: LEFT + 0.22, y: TOP + 0.03, w: 2.62, h: 0.76 }, { color: LIGHT.blue, fontSize: 40, bold: true });
  text(slide, 'Ítems del alcance acordado', { x: LEFT + 2.95, y: TOP + 0.26, w: 3.35, h: 0.27 },
    { fontSize: 13, bold: true });
  const pillars = [
    ['Identidad y acceso', 'Ingreso local y Entra ID, con permisos de 6 roles en servidor.'],
    ['Comunidad académica', 'Consultas por carrera y materia, respuestas y recursos docentes.'],
    ['Seguimiento de cursada', 'Comisiones, inscripciones, notas y constancias de regularidad.'],
    ['Perfil y CV ATS', 'Perfil editable, CV A4 y copia versionada por candidatura.'],
    ['Bolsa laboral y portal B2B', 'Empresas habilitadas, vacantes y seguimiento de candidaturas.'],
    ['Tiempo real y gobierno', 'Chat privado, adjuntos, denuncias auditables y administración.'],
  ];
  pillars.forEach(([title, body], index) => {
    const w = (leftW - 0.15) / 2;
    const x = LEFT + (index % 2) * (w + 0.15);
    const y = 2.39 + Math.floor(index / 2) * 1.07;
    detailCard(slide, { x, y, w, h: 1.00 }, title, body, { accent: index % 2 ? LIGHT.teal : LIGHT.blue });
  });

  const rightX = LEFT + leftW + 0.22;
  const rightW = RIGHT - rightX;
  panel(slide, { x: rightX, y: TOP, w: rightW, h: 2.99 }, LIGHT);
  text(slide, 'Demostración en vivo', { x: rightX + 0.24, y: TOP + 0.15, w: rightW - 0.48, h: 0.30 },
    { fontSize: 14, bold: true, objectName: 'Panel heading' });
  meta[6].split('|').forEach((label, index) => {
    const y = TOP + 0.57 + index * 0.61;
    pill(slide, String(index + 1), { x: rightX + 0.24, y: y + 0.08, w: 0.37, h: 0.33 }, LIGHT);
    text(slide, label, { x: rightX + 0.78, y, w: rightW - 1.02, h: 0.49 }, { fontSize: 11.5, valign: 'mid' });
    if (index < 3) rule(slide, LIGHT.line, rightX + 0.24, y + 0.55, rightW - 0.48);
  });
  meta[2].split('|').forEach((label, index) => {
    compactCard(slide, { x: rightX, y: 4.56 + index * 0.51, w: rightW, h: 0.46 }, label);
  });

  const accountsY = 5.66;
  const accountsInset = 0.24;
  const accountsWidth = CONTENT_WIDTH - 2 * accountsInset;
  panel(slide, { x: LEFT, y: accountsY, w: CONTENT_WIDTH, h: BOTTOM - accountsY }, LIGHT,
    { background: LIGHT.paleBlue, shadow: false });
  text(slide, heading, { x: LEFT + accountsInset, y: accountsY + 0.13, w: accountsWidth, h: 0.25 },
    { fontSize: 13, bold: true, objectName: 'Panel heading' });
  rule(slide, LIGHT.line, LEFT + accountsInset, accountsY + 0.44, accountsWidth);

  const columnGap = 0.18;
  const columnWidth = (accountsWidth - 2 * columnGap) / 3;
  const roleWidth = 1.15;
  accounts.forEach(([role, email], index) => {
    const x = LEFT + accountsInset + (index % 3) * (columnWidth + columnGap);
    const y = accountsY + 0.52 + Math.floor(index / 3) * 0.29;
    text(slide, role, { x, y, w: roleWidth, h: 0.23 }, { fontSize: 11.5, bold: true, wrap: false });
    text(slide, email, { x: x + roleWidth, y, w: columnWidth - roleWidth, h: 0.23 },
      { fontSize: 11.5, color: LIGHT.text, wrap: false });
  });
}

function closing(slide, { oneitbHd }, [title, footer]) {
  // Logo HD y texto institucional -> centra las tres piezas -> compone el cierre.
  const logoWidth = 6.00;
  const logoHeight = logoWidth / oneitbHd.ratio;
  const logoY = 1.55;
  const textBox = { x: (WIDTH - CONTENT_WIDTH) / 2, w: CONTENT_WIDTH };
  addContainedImage(slide, oneitbHd.filePath, oneitbHd.ratio,
    { x: (WIDTH - logoWidth) / 2, y: logoY, w: logoWidth, h: logoHeight });
  text(slide, title, { ...textBox, y: logoY + logoHeight + 0.78, h: 0.88 },
    { fontSize: 44, bold: true, align: 'center', objectName: 'Title' });
  text(slide, footer, { ...textBox, y: 6.99, h: 0.26 },
    { fontSize: 11, color: LIGHT.text, align: 'center' });
}

const DRAW_SLIDE = [
  cover, valueProposition, themes, identity, architecture, dataModel, community, academicTracking, professionalProfile,
  jobs, employerPortal, chat, moderation, quality, deployment, productionGaps, balance, closing,
];

async function main() {
  const flags = process.argv.slice(2);
  if (flags.length > 1 || flags.some((flag) => flag !== '--dry-run')) throw new Error('Uso: node scripts/docs-build/build-defense-deck.mjs [--dry-run]');
  const dryRun = flags.includes('--dry-run');
  const contentPath = path.join(DEFENSE_DIR, 'defense-content.json');
  const data = JSON.parse(await readFile(contentPath, 'utf8'));
  const { notes, durationSeconds } = validateContent(data);
  const assets = await loadAssets();
  if (DRAW_SLIDE.length !== SLIDE_COUNT || SECTIONS.length !== SLIDE_COUNT) {
    throw new Error('El orden de las funciones de diseño debe cubrir las 18 láminas.');
  }

  let pptx;
  if (!dryRun) {
    const PptxGenJS = loadPptxGenJS();
    pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = AUTHORS.join(' · ');
    pptx.company = INSTITUTION;
    pptx.subject = 'Defensa de Prácticas Profesionalizantes III';
    pptx.title = 'OneITB — Defensa académica';
    pptx.lang = 'es-AR';
    pptx.theme = { headFontFace: FONT, bodyFontFace: FONT, lang: 'es-AR' };
  }

  data.slides.forEach((meta, index) => {
    const number = index + 1;
    const slide = pptx?.addSlide() ?? {};
    slideGeometry.set(slide, { number, text: [], images: [], panels: [] });
    slideFrame(slide, number, meta, LIGHT);
    DRAW_SLIDE[index](slide, assets, meta, data.demoAccounts);
    const note = [`Lámina ${number} — ${meta[0]}`, meta[4], notes[index], `Referencias: ${meta[5]}`].join('\n\n');
    slide.addNotes?.(note);
  });

  if (pptx) {
    await pptx.writeFile({ fileName: OUTPUT, compression: true });
  }
  console.log(JSON.stringify({ mode: dryRun ? 'DRY_RUN' : 'BUILD', slides: data.slides.length, images: Object.keys(assets).length,
    speechBlocks: data.speech.length, notes: notes.length, durationSeconds, qaItems: data.qa.length,
    pptx: OUTPUT }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
