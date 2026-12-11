const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 34.02; // 12 mm en A4
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const PAGE_TOP = PAGE_HEIGHT - MARGIN;
const PAGE_BOTTOM = MARGIN + 19;
const WIN_ANSI_EXTENDED = '€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ';

// Avances WinAnsi de Helvetica Base 14 desde 0x20, en milésimas de em. Oblique comparte los de Regular.
const REGULAR_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 0,
  556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0,
  0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667,
  278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333,
  400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611,
  667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278,
  722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611,
  556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500,
];
const BOLD_WIDTHS = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 0,
  556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0,
  0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667,
  278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333,
  400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611,
  722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278,
  722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611,
  556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278,
  611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556,
];

const INK = '0.09 0.14 0.21';
const MUTED = '0.29 0.35 0.42';
const ACCENT = '0.07 0.38 0.39';
const BAND = '0.10 0.18 0.28';
const RULE = '0.78 0.83 0.87';
const PALE = '0.95 0.97 0.98';
const WHITE = '1 1 1';
const SUBTITLE = '0.85 0.92 0.95';

const clean = (value) => typeof value === 'string' ? value.trim().normalize('NFC') : '';
const join = (...parts) => parts.map(clean).filter(Boolean).join(' · ');
const visible = (items) => (items ?? []).filter((item) => item && !item.hidden && !item.isHidden);
const point = (number) => number.toFixed(2);

// Carácter Unicode -> traduce a WinAnsi con reemplazo seguro -> byte para medir y dibujar
const winAnsiByte = (character) => {
  const code = character.codePointAt(0);
  if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) return code;
  const extendedIndex = code === 0 ? -1 : WIN_ANSI_EXTENDED.indexOf(character);
  return extendedIndex < 0 ? 63 : 128 + extendedIndex;
};

// Fuente Base 14 -> suma avances WinAnsi sin kerning -> ancho exacto del operador Tj
const textWidth = (value, size, font) => {
  const widths = font === 'F2' ? BOLD_WIDTHS : REGULAR_WIDTHS;
  let units = 0;
  for (const character of value) units += widths[winAnsiByte(character) - 32];
  return units * size / 1000;
};

// Línea de origen -> ajusta por palabra y parte segmentos extensos -> líneas dentro de la columna
const wrapLine = (value, width, size, font) => {
  const lines = [];
  let line = '';
  let advance = 0;
  const spaceWidth = textWidth(' ', size, font);

  for (const word of value.match(/\S+/gu) ?? []) {
    const wordWidth = textWidth(word, size, font);
    if (line && advance + spaceWidth + wordWidth > width) {
      lines.push(line);
      line = '';
      advance = 0;
    }
    if (wordWidth <= width) {
      if (line) {
        line += ' ';
        advance += spaceWidth;
      }
      line += word;
      advance += wordWidth;
      continue;
    }
    for (const character of word) {
      const characterWidth = textWidth(character, size, font);
      if (line && advance + characterWidth > width) {
        lines.push(line);
        line = '';
        advance = 0;
      }
      line += character;
      advance += characterWidth;
    }
  }
  return [...lines, line];
};

// Campo del CV -> respeta saltos explícitos y mide cada párrafo -> líneas de dibujo
const wrap = (value, width, size, font) =>
  value.split(/\r\n?|\n|\u2028|\u2029/u).flatMap((line) => wrapLine(line, width, size, font));

// Texto y posición -> dibuja caracteres WinAnsi seleccionables -> comando de contenido PDF
const drawText = (value, x, baseline, size, font = 'F1', color = INK) => {
  if (!value) return '';
  const hex = Array.from(value, (character) => winAnsiByte(character).toString(16).padStart(2, '0')).join('');
  return ['BT', color, 'rg /' + font, size, 'Tf 1 0 0 1', point(x), point(baseline), 'Tm <' + hex + '> Tj ET'].join(' ');
};

const fillRect = (x, y, width, height, color) =>
  [color, 'rg', point(x), point(y), point(width), point(height), 're f'].join(' ');

const drawRule = (x, y, width) =>
  [RULE, 'RG 0.65 w', point(x), point(y), 'm', point(x + width), point(y), 'l S'].join(' ');

// Coordenadas de habilidad -> traza un contorno redondeado Bézier -> fondo y borde vectoriales
const drawPill = (x, y, width, height) => {
  const right = x + width;
  const top = y + height;
  const radius = 5;
  const tangent = radius * 0.55228475;
  return [
    PALE + ' rg ' + RULE + ' RG 0.65 w',
    [x + radius, y].map(point).join(' ') + ' m',
    [right - radius, y].map(point).join(' ') + ' l',
    [right - radius + tangent, y, right, y + radius - tangent, right, y + radius].map(point).join(' ') + ' c',
    [right, top - radius].map(point).join(' ') + ' l',
    [right, top - radius + tangent, right - radius + tangent, top, right - radius, top].map(point).join(' ') + ' c',
    [x + radius, top].map(point).join(' ') + ' l',
    [x + radius - tangent, top, x, top - radius + tangent, x, top - radius].map(point).join(' ') + ' c',
    [x, y + radius].map(point).join(' ') + ' l',
    [x, y + radius - tangent, x + radius - tangent, y, x + radius, y].map(point).join(' ') + ' c h B',
  ].join('\n');
};

// Perfil y notas -> conserva líneas vacías y sangría de viñetas -> filas paginables
const bodyRows = (value, { font = 'F1', color = INK, size = 11 } = {}) =>
  clean(value).split(/\r\n?|\n|\u2028|\u2029/u).flatMap((sourceLine) => {
    const bullet = sourceLine.trimStart().match(/^([•*–—-]|\d+[.)])\s+(\S.*)$/u);
    const marker = bullet?.[1] ?? '';
    const indent = marker ? textWidth(marker, size, font) + 6 : 0;
    return wrapLine(bullet?.[2] ?? sourceLine, CONTENT_WIDTH - indent, size, font).map((line, index) => ({
      height: 15,
      draw: (top) => [
        index === 0 && drawText(marker, MARGIN, top - 11, size, font, color),
        drawText(line, MARGIN + indent, top - 11, size, font, color),
      ],
    }));
  });

// Experiencia, estudios y proyectos -> alinea el rango a la derecha -> filas de una entrada
const entryRows = ({ title, subtitle, dates, details = [] }) => {
  const dateSize = 9.5;
  const dateText = clean(dates);
  const dateWidth = dateText ? Math.min(CONTENT_WIDTH * 0.32, textWidth(dateText, dateSize, 'F1') + 1) : 0;
  const dateLines = dateText ? wrap(dateText, dateWidth, dateSize, 'F1') : [];
  const titleLines = wrap(clean(title), CONTENT_WIDTH - (dateWidth ? dateWidth + 14 : 0), 11, 'F2');
  const headings = Array.from({ length: Math.max(titleLines.length, dateLines.length) }, (_, index) => {
    const dateLine = dateLines[index] ?? '';
    return {
      height: 15,
      draw: (top) => [
        drawText(titleLines[index], MARGIN, top - 11, 11, 'F2'),
        drawText(dateLine, PAGE_WIDTH - MARGIN - textWidth(dateLine, dateSize, 'F1'), top - 11, dateSize, 'F1', MUTED),
      ],
    };
  });
  return [
    ...headings,
    ...(clean(subtitle) ? bodyRows(subtitle, { font: 'F3', color: MUTED }) : []),
    ...details.filter(clean).flatMap((detail) => bodyRows(detail)),
  ];
};

// Habilidades visibles -> envuelve etiquetas y distribuye chips -> filas con márgenes seguros
const skillRows = (skills) => {
  const height = 20;
  const gap = 6;
  const inset = 8;
  const size = 10;
  const rows = [];
  let chips = [];
  let x = 0;
  for (const label of skills) {
    for (const line of wrap(label, CONTENT_WIDTH - inset * 2 - 1, size, 'F2')) {
      if (!line) continue;
      const width = textWidth(line, size, 'F2') + inset * 2;
      if (x + width > CONTENT_WIDTH) {
        rows.push(chips);
        chips = [];
        x = 0;
      }
      chips.push({ line, width, x: MARGIN + x });
      x += width + gap;
    }
  }
  if (chips.length) rows.push(chips);
  return rows.map((row) => ({
    height: height + gap,
    draw: (top) => row.flatMap((chip) => [
      drawPill(chip.x + 0.4, top - height, chip.width - 0.8, height),
      drawText(chip.line, chip.x + inset, top - 13, size, 'F2', ACCENT),
    ]),
  }));
};

// Identidad y contactos disponibles -> dibuja banda y barra en dos columnas -> cabecera A4
const headerRows = (cv) => {
  const inset = 15;
  const width = CONTENT_WIDTH - inset * 2;
  const x = MARGIN + inset;
  const name = clean(cv.name) || 'Usuario OneITB';
  const subtitle = join(cv.title, ...(cv.careerNames ?? []));
  const bandRow = (height, line, size, font, color) => ({
    height,
    draw: (top) => [
      fillRect(MARGIN, top - height, CONTENT_WIDTH, height + 0.02, BAND),
      fillRect(MARGIN, top - height, 4, height + 0.02, ACCENT),
      drawText(line, x, top - size, size, font, color),
    ],
  });
  const rows = [
    bandRow(13),
    ...wrap(name, width, 25, 'F2').map((line) => bandRow(30, line, 25, 'F2', WHITE)),
    ...(subtitle ? wrap(subtitle, width, 12, 'F1').map((line) => bandRow(17, line, 12, 'F1', SUBTITLE)) : []),
    bandRow(10),
  ];
  const siteIsGitHub = /^https?:\/\/(?:www\.)?github\.com(?:[/?#]|$)/iu.test(clean(cv.website));
  const contacts = [
    ['Correo', cv.email], ['Teléfono', cv.phone],
    ['LinkedIn', cv.linkedIn],
    ['GitHub', cv.github || (siteIsGitHub ? cv.website : null)],
    ['Ubicación', cv.location],
    ['Sitio web', siteIsGitHub ? null : cv.website],
  ].filter(([, value]) => clean(value));

  const contactSize = 9;
  const gutter = 16;
  const columnWidth = (width - gutter) / 2;
  for (let index = 0; index < contacts.length; index += 2) {
    const pair = contacts.slice(index, index + 2).map(([label, value]) => {
      const prefix = label + ':';
      const indent = textWidth(prefix, contactSize, 'F2') + 5;
      return { prefix, indent, lines: wrap(clean(value), (index + 1 < contacts.length ? columnWidth : width) - indent, contactSize, 'F1') };
    });
    const lineCount = Math.max(...pair.map(({ lines }) => lines.length));
    for (let line = 0; line < lineCount; line += 1) {
      rows.push({
        height: 14,
        draw: (top) => [
          fillRect(MARGIN, top - 14, CONTENT_WIDTH, 14.02, PALE),
          ...pair.flatMap(({ prefix, indent, lines }, column) => {
            const left = x + column * (columnWidth + gutter);
            return [
              line === 0 && drawText(prefix, left, top - 10, contactSize, 'F2', ACCENT),
              drawText(lines[line], left + indent, top - 10, contactSize),
            ];
          }),
        ],
      });
    }
  }
  return rows;
};

// Captura visible -> organiza entradas según la plantilla A4 -> secciones sin campos vacíos
const layoutSections = (cv) => {
  const dateRange = (item) => [clean(item.startDate), clean(item.endDate)].filter(Boolean).join(' – ');
  const entries = (items, format) => visible(items).map(format)
    .filter(({ title, subtitle, dates, details }) => [title, subtitle, dates, ...details].some(clean))
    .map(entryRows);

  return [
    ['Perfil profesional', clean(cv.summary) ? [bodyRows(cv.summary)] : []],
    ['Habilidades', [skillRows(visible(cv.skills).map((item) => join(item.name, item.level)).filter(Boolean))]],
    ['Experiencia laboral', entries(cv.experience, (item) => ({
      title: item.role, subtitle: item.company, dates: dateRange(item), details: [item.location, item.description],
    }))],
    ['Proyectos', entries(cv.projects, (item) => ({
      title: item.name, subtitle: item.role, dates: dateRange(item), details: [item.description, item.url],
    }))],
    ['Formación académica', entries(cv.education, (item) => ({
      title: item.degree, subtitle: item.institution, dates: dateRange(item), details: [item.location, item.description],
    }))],
    ['Idiomas', visible(cv.languages).map((item) => join(item.name, item.level)).filter(Boolean)
      .map((label) => bodyRows('• ' + label))],
    ['Certificaciones', entries(cv.certifications, (item) => ({
      title: typeof item === 'string' ? item : item.name || item.title,
      subtitle: item.issuer, dates: item.date || dateRange(item), details: [item.description, item.url],
    }))],
  ];
};

// Filas vectoriales -> reserva espacio para encabezados y continuaciones -> páginas con pie numerado
const layoutCv = (cv) => {
  const pages = [];
  let commands = [];
  let y = PAGE_TOP;

  const ensureSpace = (height) => {
    if (y - height >= PAGE_BOTTOM || !commands.length) return;
    pages.push(commands);
    commands = [];
    y = PAGE_TOP;
  };
  const renderRow = ({ height, draw }) => {
    ensureSpace(height);
    commands.push(...draw(y).filter(Boolean));
    y -= height;
  };
  const leadingHeight = (rows) => {
    const fullHeight = rows.reduce((total, row) => total + row.height, 0);
    return fullHeight <= 76 ? fullHeight : rows[0].height + rows[1].height;
  };

  headerRows(cv).forEach(renderRow);
  for (const [heading, groups] of layoutSections(cv)) {
    const visibleGroups = groups.filter((rows) => rows.length);
    if (!visibleGroups.length) continue;

    const headingHeight = 25;
    const sectionGap = 12;
    ensureSpace(sectionGap + headingHeight + leadingHeight(visibleGroups[0]));
    if (y < PAGE_TOP) y -= sectionGap;
    renderRow({ height: headingHeight, draw: (top) => [
      fillRect(MARGIN, top - 14, 3, 13, ACCENT),
      drawText(heading.toLocaleUpperCase('es-AR'), MARGIN + 9, top - 11, 11, 'F2', ACCENT),
      drawRule(MARGIN, top - 18, CONTENT_WIDTH),
    ] });
    visibleGroups.forEach((rows, index) => {
      const groupGap = index === 0 ? 0 : 6;
      ensureSpace(groupGap + leadingHeight(rows));
      if (y < PAGE_TOP) y -= groupGap;
      rows.forEach(renderRow);
    });
  }
  pages.push(commands);

  return pages.map((page, index) => {
    const label = 'Página ' + (index + 1) + ' de ' + pages.length + ' · OneITB';
    return [
      ...page, drawRule(MARGIN, MARGIN + 11, CONTENT_WIDTH),
      drawText(label, PAGE_WIDTH - MARGIN - textWidth(label, 8.5, 'F1'), MARGIN, 8.5, 'F1', MUTED),
    ].join('\n') + '\n';
  });
};

// Comandos ASCII -> serializa páginas A4, fuentes y tabla xref -> Blob PDF 1.4
export const createCvPdf = (cv) => {
  const pages = layoutCv(cv);
  const pageIds = pages.map((_, index) => 6 + index * 2);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /Lang (es-AR) >>',
    '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pageIds.map((id) => id + ' 0 R').join(' ') + '] >>',
    ...['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique'].map((font) =>
      '<< /Type /Font /Subtype /Type1 /BaseFont /' + font + ' /Encoding /WinAnsiEncoding >>'),
    ...pages.flatMap((page, index) => [
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PAGE_WIDTH + ' ' + PAGE_HEIGHT +
        '] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ' + (pageIds[index] + 1) + ' 0 R >>',
      '<< /Length ' + page.length + ' >>\nstream\n' + page + 'endstream',
    ]),
  ];

  const chunks = ['%PDF-1.4\n'];
  let offset = chunks[0].length;
  const xref = objects.map((object, index) => {
    const entry = String(offset).padStart(10, '0') + ' 00000 n \n';
    const chunk = (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
    chunks.push(chunk);
    offset += chunk.length;
    return entry;
  });
  chunks.push('xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n' + xref.join('') +
    'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + offset + '\n%%EOF\n');
  return new Blob(chunks, { type: 'application/pdf' });
};

// Captura autorizada y postulante -> prepara un nombre seguro -> descarga local de PDF
export const downloadCvPdf = (cv, applicant) => {
  const name = [clean(applicant?.lastName), clean(applicant?.firstName)].filter(Boolean).join('_') || clean(cv.name);
  const filename = name.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 90) || 'Postulante';
  const url = URL.createObjectURL(createCvPdf(cv));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'CV_' + filename + '.pdf';
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
