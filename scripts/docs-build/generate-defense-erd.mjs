#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// node scripts/docs-build/generate-defense-erd.mjs [--svg-only | --dry-run]
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SNAPSHOT = path.join(ROOT, 'API Graphql/Data/Migrations/OneItbContextModelSnapshot.cs');
const OUTPUT = path.join(ROOT, 'docs/academic/defense/assets/der-completo-proyeccion');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WIDTH = 2200;
const HEIGHT = 980;
const ZONE_TOP = 130;
const ZONE_BOTTOM = 920;
const ZONE_WIDTH = 704;
const BOX_WIDTH = 296;
const ROWS = [178, 352, 526, 700];
const LINE_WIDTH = 2.2;
const TITLE = 'Diagrama entidad–relación de OneITB';
const SUBTITLE = 'Esquema dbo · EF Core 8.0.6 / SQL Server 2022 · Sin propiedades sombra · Crow’s Foot';
const SUMMARY = '39 entidades · 67 FKs (detalle íntegro en 3 láminas de la Memoria)';

const DOMAINS = [
  {
    title: 'Identidad, perfil CV y empleo B2B',
    x: 24, background: '#EFF6FF', header: '#DBEAFE', border: '#ABC6EC', ink: '#1E3A8A',
    cards: [
      { table: 'Accounts', column: 0, row: 0, rows: [
        ['UX', 'Email'], ['UX', '(ExternalProvider, ExternalTenantId,'], ['', 'ExternalSubjectId) · filtrado'],
      ] },
      { table: 'Users', column: 1, row: 0, rows: [
        ['FK', 'Id → Accounts · Cascade'], ['Perfil', 'Role · IsActive · IsPublicProfile'],
      ] },
      { title: 'Acceso y onboarding', column: 0, row: 1, members: [
        ['MagicLinks', ' → Accounts'], ['EmployerOnboardingOutboxMessages', '', ' → EmployerRequests'],
      ] },
      { table: 'JobOffers', column: 1, row: 1, rows: [
        ['FK', 'EmployerId → Users'], ['Vigencia', 'IsActive'],
      ] },
      { table: 'EmployerRequests', column: 0, row: 2, rows: [
        ['FK', 'ProcessedByAdminId → Users'], ['FK', 'ProvisionedUserId → Users'], ['UX', 'Email y TaxId · filtrados'],
      ] },
      { table: 'JobApplications', column: 1, row: 2, rows: [
        ['FK', 'JobOfferId → JobOffers'], ['FK', 'ApplicantId → Users'], ['UX', '(JobOfferId, ApplicantId)'],
      ] },
      { title: 'Perfil CV', column: 0, row: 3, height: 185, members: [
        ['UserCvExperiences'], ['UserCvEducations'], ['UserCvProjects'], ['UserCvSkills'], ['UserCvLanguages'],
      ] },
      { table: 'JobApplicationCvs', column: 1, row: 3, highlight: 'Snapshot inmutable', rows: [
        ['FK', 'ApplicationId → JobApplications'], ['Control', 'ISJSON(PayloadJson) = 1'],
      ] },
    ],
  },
  {
    title: 'Comunidad social, chat y moderación',
    x: 748, background: '#EDF9F7', header: '#CEF1EA', border: '#A4D5CD', ink: '#115E59',
    cards: [
      { table: 'Inquiries', column: 0, row: 0, badge: 'SD', rows: [
        ['FK', 'UserId → Users'], ['FK', 'SubjectId → Subjects'], ['SD', 'IsActive'],
      ] },
      { table: 'CommunityReports', column: 1, row: 0, rows: [
        ['FK', 'InquiryId · ReporterId (Users)'], ['FK', '(CommentId,InquiryId) → Comments'], ['UX', 'Un reporte por autor y objetivo'],
      ] },
      { table: 'Comments', column: 0, row: 1, badge: 'SD', rows: [
        ['FK', 'InquiryId · ParentCommentId'], ['FK', 'UserId · ReplyToUserId → Users'], ['AK', '(Id, InquiryId)'],
      ] },
      { table: 'Messages', column: 1, row: 1, rows: [
        ['FK', 'SenderId · ReceiverId → Users'], ['UX', '(SenderId, ClientMessageId) filtrado'],
      ] },
      { title: 'Interacciones sociales', column: 0, row: 2, height: 151, members: [
        ['SocialAttachments', ' (XOR)'], ['Reactions', ' → Inquiries'],
        ['CommentReactions', ' → Comments'], ['UserInteractions', ' → Users'],
      ] },
      { table: 'MessageAttachments', column: 1, row: 2, rows: [
        ['FK', 'MessageId → Messages'], ['FK · UX', 'UploadId → PrivateUploads'],
      ] },
      { table: 'ModerationAudits', column: 0, row: 3, rows: [
        ['FK', 'ActorUserId · TargetUserId → Users'], ['FK', 'TargetCommentId · TargetInquiryId'],
        ['FK', 'TargetReportId'],
      ] },
      { title: 'Adjuntos y avisos', column: 1, row: 3, members: [
        ['PrivateUploads'], ['Notifications', ' → Users'], ['NotificationPreferences', ' → Users'],
      ] },
    ],
  },
  {
    title: 'Académico, comisiones y auditoría',
    x: 1472, background: '#F3F2FD', header: '#E4E3FA', border: '#C4BFEE', ink: '#373080',
    cards: [
      { table: 'Careers', column: 0, row: 0, rows: [['UX', 'Name']] },
      { table: 'CourseSections', column: 1, row: 0, rows: [
        ['FK', 'SubjectId → Subjects'], ['UX', '(SubjectId, Term, Code)'],
      ] },
      { table: 'Subjects', column: 0, row: 1, rows: [
        ['FK', 'CareerId → Careers'], ['UX', 'Code · Name'],
      ] },
      { table: 'SectionEnrollments', column: 1, row: 1, rows: [
        ['FK', 'SectionId → CourseSections'], ['FK', 'StudentId → Users'],
      ] },
      { title: 'Catálogo y cursada', column: 0, row: 2, height: 158, members: [
        ['UserCareers', ' → Careers y Users'], ['SubjectPrerequisites', ' → Subjects'],
        ['AcademicResources', ' → Subjects'], ['AcademicProgress', ' → Subjects y Users'],
        ['SectionInstructors', ' → CourseSections'],
      ] },
      { table: 'SectionGrades', column: 1, row: 2, rows: [
        ['FK · UX', '(SectionId, StudentId)'], ['', '→ SectionEnrollments'], ['FK', 'AssignedById → Users'],
      ] },
      { title: 'Regularidad y auditoría', column: 0, row: 3, members: [
        ['EnrollmentStandings'], ['AuditLogs', ' → Users'],
      ] },
      { table: 'RegularStudentCertificates', column: 1, row: 3, rows: [
        ['FK', 'StandingId → EnrollmentStandings'], ['Emisión', 'IssuedAt · Term'],
      ] },
    ],
  },
];

// Las rutas de las tarjetas agrupadas representan la FK de la tabla nombrada.
const CONNECTIONS = [
  ['Users.Id', ['right', 60], ['left', 60]],
  ['MagicLinks.AccountId', ['bottom', 148], ['top', 148]],
  ['EmployerOnboardingOutboxMessages.EmployerRequestId', ['top', 148], ['bottom', 148]],
  ['UserCvExperiences.UserId', ['left', 103], ['right', 84], 375],
  ['JobOffers.EmployerId', ['bottom', 148], ['top', 148]],
  ['JobApplications.JobOfferId', ['bottom', 148], ['top', 148]],
  ['JobApplicationCvs.ApplicationId', ['bottom', 148], ['top', 148]],
  ['Comments.InquiryId', ['bottom', 148], ['top', 148]],
  ['CommunityReports.InquiryId', ['right', 60], ['left', 60]],
  ['CommentReactions.CommentId', ['bottom', 148], ['top', 148]],
  ['ModerationAudits.TargetReportId', ['left', 104], ['right', 82], 1100],
  ['MessageAttachments.MessageId', ['bottom', 148], ['top', 148]],
  ['MessageAttachments.UploadId', ['top', 148], ['bottom', 148]],
  ['Subjects.CareerId', ['bottom', 148], ['top', 148]],
  ['CourseSections.SubjectId', ['right', 62], ['left', 65], 1824],
  ['AcademicResources.SubjectId', ['bottom', 148], ['top', 148]],
  ['SectionEnrollments.SectionId', ['bottom', 148], ['top', 148]],
  ['SectionGrades.SectionId,StudentId', ['bottom', 148], ['top', 148]],
  ['RegularStudentCertificates.StandingId', ['right', 71], ['left', 71]],
];

const PORTS = { left: [1, 0, 180], right: [1, 0, 0], top: [0, 1, -90], bottom: [0, 1, 90] };
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeXml = (value) => String(value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
const names = (value) => [...value.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const fields = (columns) => columns.length === 1 ? columns[0] : '(' + columns.join(', ') + ')';

// Snapshot EF -> resuelve claves, índices y obligatoriedad -> modelo relacional del DER.
function readModel(source) {
  const blocks = [...source.matchAll(/modelBuilder\.Entity\("([^"]+)", b =>\s*\{([\s\S]*?)\n {16}\}\);/g)];
  const tablesByType = new Map();
  const requiredNavigations = new Map();
  for (const [, type, body] of blocks) {
    const required = [...body.matchAll(/b\.Navigation\("([^"]+)"\)\s*\.IsRequired\(\);/g)];
    if (required.length) requiredNavigations.set(type, new Set(required.map((match) => match[1])));

    const table = body.match(/\.ToTable\("([^"]+)", "dbo"/)?.[1];
    if (!table) continue;
    const key = names(body.match(/b\.HasKey\(([^)]+)\)/)[1]);
    const unique = [...body.matchAll(/b\.HasIndex\(([^)]+)\)\s*\.IsUnique\(\)([^;]*);/g)]
      .map(([, columns, options]) => fields(names(columns)) + (options.includes('.HasFilter(') ? ' [filtro]' : ''));
    tablesByType.set(type, {
      table, key, unique, rowVersion: body.includes('("RowVersion")'),
    });
  }

  const relations = [];
  for (const [, dependentType, body] of blocks) {
    for (const [, principalType, chain] of body.matchAll(/b\.HasOne\("([^"]+)",[^\n]*\)([\s\S]*?);/g)) {
      const dependent = tablesByType.get(dependentType);
      const principal = tablesByType.get(principalType);
      assert(dependent && principal, 'La FK debe unir dos tablas dbo del inventario.');
      const oneToOne = chain.match(/\.WithOne\(([^)]*)\)/);
      const fk = names(chain.match(/\.HasForeignKey\(([^)]+)\)/)[1]);
      if (oneToOne) assert.equal(fk.shift(), dependentType);
      const keyOverride = chain.match(/\.HasPrincipalKey\(([^)]+)\)/)?.[1];
      const deleteBehavior = chain.match(/\.OnDelete\(DeleteBehavior\.(\w+)\)/)?.[1];
      const inverse = oneToOne && names(oneToOne[1])[0];
      relations.push({
        id: `${dependent.table}.${fk.join(',')}`,
        from: principal.table,
        to: dependent.table,
        fk,
        key: keyOverride ? names(keyOverride) : principal.key,
        start: chain.includes('.IsRequired()') ? 'one' : 'zeroOne',
        end: oneToOne ? (requiredNavigations.get(principalType)?.has(inverse) ? 'one' : 'zeroOne') : (dependent.unique.includes(fields(fk)) ? 'zeroOne' : 'zeroMany'),
        deleteBehavior,
      });
    }
  }

  const tables = new Map([...tablesByType.values()].map((table) => [table.table, table]));
  assert.equal(tables.size, 39);
  assert.equal(relations.length, 67);
  assert.equal(new Set(relations.map(({ id }) => id)).size, 67);
  assert(relations.every(({ id, from, deleteBehavior }) =>
    deleteBehavior === (id === 'Users.Id' && from === 'Accounts' ? 'Cascade' : 'Restrict')));
  return { tables, relations };
}

// Tarjetas por dominio -> fija coordenadas y comprueba el inventario -> puertos por tabla.
function placeCards(tables) {
  const boxes = new Map();
  const cards = DOMAINS.flatMap((domain) => {
    assert.equal(domain.cards.filter(({ table }) => table).length, 6);
    assert.equal(domain.cards.filter(({ members }) => members).length, 2);
    const placed = domain.cards.map((card) => ({
      ...card, domain, x: domain.x + 20 + card.column * 368, y: ROWS[card.row],
      width: BOX_WIDTH, height: card.height ?? 132,
    }));
    const previousCount = boxes.size;
    for (const card of placed) {
      for (const [name] of card.members ?? [[card.table]]) {
        assert(tables.has(name) && !boxes.has(name), `Tabla inválida o duplicada: ${name}`);
        boxes.set(name, card);
      }
    }
    assert.equal(boxes.size - previousCount, 13);
    return placed;
  });
  assert.equal(boxes.size, tables.size);
  return { cards, boxes };
}

// Lado y desplazamiento -> calcula el punto de anclaje -> extremo ortogonal.
function port({ x, y, width, height }, [side, offset]) {
  const [alongY, alongX, angle] = PORTS[side];
  assert(offset >= 8 && offset <= (alongY ? height : width) - 8);
  return {
    point: [x + alongX * offset + (side === 'right' ? width : 0),
      y + alongY * offset + (side === 'bottom' ? height : 0)],
    angle,
  };
}

// FKs del snapshot -> une los puertos con cardinalidad real -> conectores de cada dominio.
function placeRoutes(boxes, relations) {
  const byId = new Map(relations.map((relation) => [relation.id, relation]));
  return CONNECTIONS.map(([id, fromPort, toPort, viaX]) => {
    const relation = byId.get(id);
    assert(relation, `FK desconocida: ${id}`);
    const from = boxes.get(relation.from);
    const to = boxes.get(relation.to);
    assert.equal(from.domain, to.domain);
    const start = port(from, fromPort);
    const end = port(to, toPort);
    const turns = viaX === undefined ? [] : [[viaX, start.point[1]], [viaX, end.point[1]]];
    return { ...relation, points: [start.point, ...turns, end.point], startAngle: start.angle,
      endAngle: end.angle, domain: from.domain };
  });
}

// Claves referenciadas fuera del dominio -> reserva el canal superior -> puentes discontinuos.
function placeBridges(boxes, relations) {
  const references = relations.filter(({ from, to }) => boxes.get(from).domain !== boxes.get(to).domain);
  assert.deepEqual([...new Set(references.map(({ from, key }) => `${from}.${key.join('.')}`))].sort(),
    ['Subjects.Id', 'Users.Id']);
  const users = port(boxes.get('Users'), ['top', 148]).point;
  const subjects = port(boxes.get('Subjects'), ['left', 63]).point;
  return [
    { label: 'Users.Id', color: DOMAINS[0].ink, labelX: 737, y: 71,
      tracks: [[users, [users[0], 71], [2065, 71], [2065, 119]], [[1284, 71], [1284, 91]]] },
    { label: 'Subjects.Id', color: DOMAINS[2].ink, labelX: 1100, y: 105,
      tracks: [[[916, 122], [916, 105], [1482, 105], [1482, subjects[1]], subjects]] },
  ];
}

// Tarjetas y segmentos -> comprueba límites y separación -> evidencia geométrica del DER.
function checkGeometry(cards, tracks) {
  for (const [index, card] of cards.entries()) {
    const { x, y, width, height, domain } = card;
    assert(x >= domain.x && x + width <= domain.x + ZONE_WIDTH);
    assert(y >= ZONE_TOP && y + height <= ZONE_BOTTOM);
    for (const other of cards.slice(index + 1)) {
      assert(x + width <= other.x || other.x + other.width <= x ||
        y + height <= other.y || other.y + other.height <= y,
      `Cajas superpuestas: ${card.table ?? card.title}, ${other.table ?? other.title}`);
    }
  }
  for (const { label, points } of tracks) {
    for (const [index, [x, y]] of points.slice(0, -1).entries()) {
      const [nextX, nextY] = points[index + 1];
      assert((x === nextX) !== (y === nextY), `Tramo no ortogonal: ${label}`);
      assert(x >= 0 && x <= WIDTH && y >= 56 && y <= ZONE_BOTTOM);
      for (const card of cards) {
        const overlap = Math.min(x, nextX) < card.x + card.width && Math.max(x, nextX) > card.x &&
          Math.min(y, nextY) < card.y + card.height && Math.max(y, nextY) > card.y;
        assert(!overlap, `La relación ${label} atraviesa ${card.table ?? card.title}`);
      }
    }
  }
}

const routePath = (points) => points.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ');

// Cardinalidad física -> dibuja barras, círculo o pata de gallo -> extremo Crow's Foot.
function crowFoot([x, y], angle, kind, color, background) {
  const crow = kind === 'many' || kind === 'zeroMany';
  const optional = kind === 'zeroOne' || kind === 'zeroMany';
  const maximum = crow ? 'M0 -7 L10 0 L0 7' : 'M8 -7 v14';
  const minimum = optional ? `<circle cx="19" cy="0" r="4.5" fill="${background}"/>` : '<path d="M19 -7 v14"/>';
  return `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="${color}" stroke-width="${LINE_WIDTH}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${maximum}"/>${minimum}</g>`;
}

// Ruta verificada -> dibuja el conector y sus extremos -> relación identificable.
function renderRoute({ id, points, start, end, startAngle, endAngle, domain: { ink, background } }) {
  return `<g data-foreign-key="${escapeXml(id)}"><path d="${routePath(points)}" fill="none" stroke="${ink}" stroke-width="${LINE_WIDTH}" stroke-linejoin="round"/>${crowFoot(points[0], startAngle, start, ink, background)}${crowFoot(points.at(-1), endAngle, end, ink, background)}</g>`;
}

// Tabla o agrupación -> imprime nombres y claves -> ficha con jerarquía visual.
function renderCard(card, tables) {
  const { x, y, width, height, title, table, members, domain: { header, border, ink } } = card;
  const model = tables.get(table);
  const badge = model?.rowVersion ? 'RV' : card.badge;
  const emphasis = Boolean(card.highlight);
  const textX = x + 12;
  const headerY = y + 25;
  const headerSize = table === 'RegularStudentCertificates' ? 20 : 22;
  const rows = members
    ? members.map(([name, note = '', detail], index) => {
      const baseline = y + 58 + index * 21;
      const version = tables.get(name).rowVersion ? `<tspan font-weight="700" fill="${ink}">[RV]</tspan>` : '';
      return `<text x="${textX}" y="${baseline}" font-size="14.5" fill="#1E293B"><tspan font-weight="700" data-entity="${name}">${name}</tspan>${escapeXml(note)}${version && !detail ? ` ${version}` : ''}</text>${detail ? `<text x="${textX}" y="${baseline + 21}" font-size="14.5" fill="#1E293B">${version}${escapeXml(detail)}</text>` : ''}`;
    })
    : [['PK', fields(model.key)], ...card.rows].map(([label, value], index) =>
      `<text x="${textX}" y="${y + 57 + index * 21}" font-size="15.5" fill="#1E293B"><tspan font-weight="700" fill="${ink}">${escapeXml(label)}</tspan>${label ? ' ' : ''}${escapeXml(value)}</text>`);
  const count = members ? `<text x="${x + width - 12}" y="${headerY}" text-anchor="end" font-size="14.5" fill="${ink}">${members.length} tablas</text>` : '';
  const highlight = emphasis ? `<text x="${textX}" y="${y + 120}" font-size="15.5" font-weight="700" fill="${ink}">${card.highlight}</text>` : '';
  return `<g>
<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="white" stroke="${emphasis ? ink : border}" stroke-width="${emphasis ? 2.2 : 1.5}"/>
<path d="M${x + 8} ${y + 1} H${x + width - 8} Q${x + width - 1} ${y + 1} ${x + width - 1} ${y + 8} V${y + 37} H${x + 1} V${y + 8} Q${x + 1} ${y + 1} ${x + 8} ${y + 1} Z" fill="${header}"/>
<text x="${textX}" y="${headerY}" font-size="${members ? 19 : headerSize}" font-weight="700" fill="${ink}"${table ? ` data-entity="${table}"` : ''}>${escapeXml(table ?? title)}</text>
${badge ? `<rect x="${x + width - 44}" y="${y + 7}" width="34" height="23" rx="5" fill="white"/><text x="${x + width - 27}" y="${headerY - 1}" text-anchor="middle" font-size="15.5" font-weight="700" fill="${ink}">${badge}</text>` : ''}
${count}
${rows.join('\n')}
${highlight}
</g>`;
}

// Muestras de cardinalidad y abreviaturas -> compone el pie -> leyenda del modelo.
function renderLegend() {
  const y = 953;
  const background = '#F8FAFC';
  const samples = [['one', '1'], ['zeroOne', '0..1'], ['many', '1..N'], ['zeroMany', '0..N']]
    .map(([kind, label], index) => {
      const x = 44 + index * 96;
      return `<path d="M${x} ${y} h31" stroke="#334155" stroke-width="${LINE_WIDTH}"/>${crowFoot([x, y], 0, kind, '#334155', background)}<text x="${x + 38}" y="${y + 5}">${label}</text>`;
    }).join('');
  return `<g fill="#334155" font-size="15">
<rect x="24" y="935" width="2152" height="37" rx="8" fill="${background}" stroke="#CBD5E1"/>
${samples}
<text x="440" y="958">PK primaria · FK foránea · AK alternativa · UX índice único · RV (RowVersion) · SD (Soft Delete) · XOR excluyente</text>
<path d="M1250 ${y} h34" stroke="#334155" stroke-width="${LINE_WIDTH}" stroke-dasharray="7 5"/>
<text x="1295" y="958">Referencia entre dominios</text>
<text x="2156" y="958" text-anchor="end" font-weight="700" fill="#0F294A">${SUMMARY}</text>
</g>`;
}

// Modelo y rutas comprobadas -> ensambla el documento -> SVG autónomo del DER.
function buildSvg(cards, routes, bridges, tables) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title description" lang="es" font-family="Segoe UI, Arial, sans-serif">
<title id="title">${TITLE}</title>
<desc id="description">Modelo troncal en notación Crow's Foot con tarjetas de tablas dependientes. ${SUMMARY}.</desc>
<rect width="${WIDTH}" height="${HEIGHT}" fill="#FFFFFF"/>
<text x="24" y="41" font-size="34" font-weight="700" fill="#0F294A">${TITLE}</text>
<text x="2176" y="25" text-anchor="end" font-size="17" fill="#334155">${SUBTITLE}</text>
<text x="2176" y="47" text-anchor="end" font-size="16" fill="#334155">DeleteBehavior.Restrict · excepción Cascade de Accounts a Users</text>
${DOMAINS.map(({ x, title, background, border, ink }) => `<g>
<rect x="${x}" y="${ZONE_TOP}" width="${ZONE_WIDTH}" height="${ZONE_BOTTOM - ZONE_TOP}" rx="11" fill="${background}" stroke="${border}"/>
<rect x="${x + 20}" y="143" width="4" height="17" rx="2" fill="${ink}"/>
<text x="${x + 32}" y="158" font-size="22" font-weight="700" fill="${ink}">${title}</text>
<text x="${x + ZONE_WIDTH - 20}" y="157" text-anchor="end" font-size="15.5" font-weight="700" fill="${ink}">13 entidades</text>
</g>`).join('\n')}
${bridges.map(({ label, color, labelX, y, tracks }) => `<g>
<path d="${tracks.map(routePath).join(' ')}" fill="none" stroke="${color}" stroke-width="${LINE_WIDTH}" stroke-dasharray="7 5"/>
<text x="${labelX}" y="${y + 5}" font-size="16" font-weight="700" text-anchor="middle" fill="${color}" stroke="white" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${label}</text>
</g>`).join('\n')}
${routes.map(renderRoute).join('\n')}
${cards.map((card) => renderCard(card, tables)).join('\n')}
${renderLegend()}
</svg>\n`;
}

// SVG validado -> captura con Chrome en un perfil temporal -> PNG con tamaño comprobado.
function renderPng(svg) {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'oneitb-erd-'));
  try {
    const html = path.join(temporary, 'diagram.html');
    const png = path.join(temporary, 'diagram.png');
    fs.writeFileSync(html,
      `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>body{margin:0;background:#fff;overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`);
    execFileSync(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--default-background-color=ffffffff',
      `--window-size=${WIDTH},${HEIGHT}`,
      '--force-device-scale-factor=1',
      `--user-data-dir=${path.join(temporary, 'profile')}`,
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ], { timeout: 60_000, stdio: 'pipe', windowsHide: true });
    const image = fs.readFileSync(png);
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.toString('ascii', 12, 16), 'IHDR');
    assert.equal(image.readUInt32BE(16), WIDTH, 'Ancho de PNG inesperado.');
    assert.equal(image.readUInt32BE(20), HEIGHT, 'Alto de PNG inesperado.');
    fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
    fs.writeFileSync(`${OUTPUT}.png`, image);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// Argumentos CLI -> valida el DER y selecciona el modo -> salida sin dependencias opcionales.
function main(args) {
  const [mode] = args;
  assert(args.length === 0 || (args.length === 1 && ['--dry-run', '--svg-only'].includes(mode)),
    'Uso: node scripts/docs-build/generate-defense-erd.mjs [--svg-only | --dry-run]');
  const { tables, relations } = readModel(fs.readFileSync(SNAPSHOT, 'utf8'));
  const { cards, boxes } = placeCards(tables);
  const routes = placeRoutes(boxes, relations);
  const bridges = placeBridges(boxes, relations);
  checkGeometry(cards, [
    ...routes.map(({ id, points }) => ({ label: id, points })),
    ...bridges.flatMap(({ label, tracks }) => tracks.map((points) => ({ label, points }))),
  ]);
  const svg = buildSvg(cards, routes, bridges, tables);
  const visibleTables = [...svg.matchAll(/data-entity="([^"]+)">([^<]+)</g)].map(([, entity, label]) => {
    assert.equal(entity, label);
    return label;
  });
  assert.deepEqual(visibleTables.sort(), [...tables.keys()].sort());
  assert(!/OneITB23|§|Elaboración propia|DF-04|Spec|ChatGPT|OpenAI|generado por IA/i.test(svg));
  console.log(`${WIDTH} × ${HEIGHT} px · ${tables.size} tablas visibles · ${relations.length} FKs en EF · ${routes.length} conectores · ${bridges.length} puentes · 0 cajas superpuestas · 0 textos prohibidos`);

  if (mode === '--dry-run') return;
  if (mode === '--svg-only') {
    fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
    fs.writeFileSync(`${OUTPUT}.svg`, svg, 'utf8');
    console.log(`${path.relative(ROOT, OUTPUT)}.svg`);
  } else {
    renderPng(svg);
    console.log(`${path.relative(ROOT, OUTPUT)}.png`);
  }
}

main(process.argv.slice(2));
