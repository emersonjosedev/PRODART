import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const crafts = new Set(['Cerâmica', 'Têxtil', 'Madeira', 'Joalheria']);
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/documento/plano-prodart.html', ['documento/plano-prodart.html', 'text/html; charset=utf-8']]
]);

class HttpError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}
const hashCode = code => createHash('sha256').update(code).digest('hex');
const json = (response, status, data) => {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(data));
};
const cleanText = (value, max) => typeof value === 'string' ? value.trim().slice(0, max + 1) : '';

async function readBody(request) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'content_type', 'Envie JSON.');
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 16_384) throw new HttpError(413, 'body_too_large', 'Dados acima do limite permitido.');
  }
  try { return JSON.parse(body); }
  catch { throw new HttpError(400, 'invalid_json', 'JSON inválido.'); }
}

function publicArtisan(row) {
  return { id: row.id, name: row.name, craft: row.craft, neighborhood: row.neighborhood,
    story: row.story, products: JSON.parse(row.products_json), initials: row.initials, color: row.color };
}
function privateArtisan(row) {
  return { ...publicArtisan(row), participations: row.participations, registration: row.registered_at,
    consentPublic: Boolean(row.consent_public), isDemo: Boolean(row.is_demo) };
}
function currentArtisan(db, request) {
  const code = request.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!code) throw new HttpError(401, 'unauthorized', 'Informe seu código de acesso.');
  const artisan = db.prepare('SELECT * FROM artisans WHERE access_code_hash = ?').get(hashCode(code));
  if (!artisan) throw new HttpError(401, 'unauthorized', 'Código de acesso inválido.');
  return artisan;
}
function fairList(db, opportunitiesOnly = false) {
  const rows = db.prepare(`SELECT f.*, e.id AS edict_id, e.version AS edict_version, e.criteria_json
    FROM fairs f JOIN edicts e ON e.fair_id = f.id
    WHERE f.status = 'published' AND ${opportunitiesOnly ? "f.deadline >= date('now')" : "f.ends_on >= date('now')"}
    ORDER BY f.starts_on`).all();
  const categoryQuery = db.prepare('SELECT craft FROM fair_categories WHERE fair_id = ? ORDER BY craft');
  const participantQuery = db.prepare(`SELECT a.id, a.name FROM fair_participants fp JOIN artisans a ON a.id = fp.artisan_id
    WHERE fp.fair_id = ? AND a.consent_public = 1 ORDER BY a.name`);
  return rows.map(row => ({ id: row.id, name: row.name, neighborhood: row.neighborhood, place: row.place,
    startsOn: row.starts_on, endsOn: row.ends_on, schedule: row.schedule, spots: row.spots,
    deadline: row.deadline, x: row.map_x, y: row.map_y, updatedAt: row.updated_at,
    categories: categoryQuery.all(row.id).map(item => item.craft),
    artisans: participantQuery.all(row.id), edictVersion: row.edict_version,
    criteria: JSON.parse(row.criteria_json) }));
}

async function route(db, request, response) {
  const url = new URL(request.url, 'http://localhost');
  const pathname = url.pathname;
  if (request.method === 'GET' && pathname === '/api/health') {
    return json(response, 200, { ok: true, database: 'sqlite', fairs: db.prepare('SELECT COUNT(*) AS n FROM fairs').get().n });
  }
  if (request.method === 'GET' && pathname === '/api/fairs') return json(response, 200, { fairs: fairList(db) });
  if (request.method === 'GET' && pathname === '/api/opportunities') return json(response, 200, { opportunities: fairList(db, true) });
  if (request.method === 'GET' && pathname === '/api/artisans') {
    const rows = db.prepare('SELECT * FROM artisans WHERE consent_public = 1 ORDER BY is_demo DESC, name').all();
    return json(response, 200, { artisans: rows.map(publicArtisan) });
  }
  if (request.method === 'POST' && pathname === '/api/artisans') {
    const body = await readBody(request);
    const name = cleanText(body.name, 80), craft = cleanText(body.craft, 30);
    const neighborhood = cleanText(body.neighborhood, 60), story = cleanText(body.story, 240);
    const products = Array.isArray(body.products) ? body.products.map(item => cleanText(item, 40)).filter(Boolean).slice(0, 5) : [];
    if (name.length < 3 || name.length > 80 || !crafts.has(craft) || !neighborhood || neighborhood.length > 60 || !story || story.length > 240 || !products.length) {
      throw new HttpError(400, 'invalid_artisan', 'Preencha nome, categoria, bairro, produtos e história dentro dos limites.');
    }
    if (typeof body.consentPublic !== 'boolean') throw new HttpError(400, 'invalid_consent', 'Informe a escolha de publicação do perfil.');
    const id = randomUUID(), accessCode = `ART-${randomBytes(16).toString('hex').toUpperCase()}`;
    const initials = name.split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join('');
    db.exec('BEGIN');
    try {
      db.prepare(`INSERT INTO artisans (id,name,craft,neighborhood,story,products_json,initials,color,consent_public,access_code_hash)
        VALUES (?,?,?,?,?,?,?,?,?,?)`).run(id, name, craft, neighborhood, story, JSON.stringify(products), initials, '#809f91', Number(body.consentPublic), hashCode(accessCode));
      db.prepare('INSERT INTO audit_log (entity,entity_id,action,details_json) VALUES (?,?,?,?)')
        .run('artisan', id, 'created', JSON.stringify({ consentPublic: body.consentPublic }));
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    return json(response, 201, { artisan: privateArtisan(db.prepare('SELECT * FROM artisans WHERE id = ?').get(id)), accessCode });
  }
  if (request.method === 'POST' && pathname === '/api/session') {
    const body = await readBody(request);
    const code = cleanText(body.accessCode, 100);
    const artisan = db.prepare('SELECT * FROM artisans WHERE access_code_hash = ?').get(hashCode(code));
    if (!artisan) throw new HttpError(401, 'unauthorized', 'Código de acesso inválido.');
    return json(response, 200, { artisan: privateArtisan(artisan) });
  }
  if (request.method === 'GET' && pathname === '/api/me') return json(response, 200, { artisan: privateArtisan(currentArtisan(db, request)) });
  if (request.method === 'GET' && pathname === '/api/applications') {
    const artisan = currentArtisan(db, request);
    const rows = db.prepare(`SELECT a.id, a.protocol, a.status, a.created_at, a.edict_version, f.id AS fair_id, f.name AS fair_name
      FROM applications a JOIN fairs f ON f.id = a.fair_id WHERE a.artisan_id = ? ORDER BY a.created_at DESC`).all(artisan.id);
    return json(response, 200, { applications: rows.map(row => ({ id: row.id, protocol: row.protocol, status: row.status,
      createdAt: row.created_at, edictVersion: row.edict_version, fairId: row.fair_id, fairName: row.fair_name })) });
  }
  if (request.method === 'GET' && pathname === '/api/rotation') {
    const artisan = currentArtisan(db, request), fairId = url.searchParams.get('fairId');
    const fair = fairList(db).find(item => item.id === fairId);
    if (!fair) throw new HttpError(404, 'not_found', 'Feira não encontrada.');
    const eligible = fair.categories.includes(artisan.craft);
    const points = eligible ? { cadastro: 30, rodizio: artisan.participations === 0 ? 30 : artisan.participations === 1 ? 20 : 10,
      categoria: 25, prazo: 15 } : null;
    return json(response, 200, { fairId, eligible, participations: artisan.participations, points,
      total: points ? Object.values(points).reduce((sum, value) => sum + value, 0) : 0,
      edictVersion: fair.edictVersion, illustrative: true });
  }
  if (request.method === 'POST' && pathname === '/api/applications') {
    const artisan = currentArtisan(db, request), body = await readBody(request);
    const fairId = cleanText(body.fairId, 80);
    const fair = fairList(db, true).find(item => item.id === fairId);
    if (!fair) throw new HttpError(404, 'opportunity_closed', 'Oportunidade inexistente ou encerrada.');
    if (!fair.categories.includes(artisan.craft)) throw new HttpError(403, 'not_eligible', 'Categoria incompatível com esta feira.');
    if (db.prepare('SELECT 1 FROM applications WHERE artisan_id = ? AND fair_id = ?').get(artisan.id, fairId)) {
      throw new HttpError(409, 'duplicate_application', 'Você já se candidatou a esta feira.');
    }
    const id = randomUUID(), protocol = `PROD-DEMO-${randomBytes(6).toString('hex').toUpperCase()}`;
    db.exec('BEGIN');
    try {
      db.prepare(`INSERT INTO applications (id,protocol,artisan_id,fair_id,edict_id,edict_version)
        VALUES (?,?,?,?,?,?)`).run(id, protocol, artisan.id, fairId, `ed-${fairId}`, fair.edictVersion);
      db.prepare('INSERT INTO audit_log (entity,entity_id,action,details_json) VALUES (?,?,?,?)')
        .run('application', id, 'created', JSON.stringify({ artisanId: artisan.id, fairId, edictVersion: fair.edictVersion }));
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    return json(response, 201, { application: { id, protocol, fairId, status: 'received', edictVersion: fair.edictVersion } });
  }
  if (request.method === 'GET' && staticFiles.has(pathname)) {
    const [relativePath, contentType] = staticFiles.get(pathname);
    const bytes = fs.readFileSync(path.join(root, relativePath));
    response.writeHead(200, { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff' });
    return response.end(bytes);
  }
  throw new HttpError(404, 'not_found', 'Rota não encontrada.');
}

export function createAppServer({ databasePath } = {}) {
  const db = openDatabase(databasePath);
  const server = http.createServer((request, response) => {
    route(db, request, response).catch(error => {
      if (response.headersSent) return response.end();
      if (!(error instanceof HttpError)) console.error(error);
      json(response, error.status || 500, { error: error.code || 'internal_error', message: error.status ? error.message : 'Erro interno.' });
    });
  });
  return { server, db };
}
