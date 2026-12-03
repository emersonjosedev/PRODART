import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../src/api.js';

async function start(databasePath) {
  const app = createAppServer({ databasePath });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  return { ...app, base: `http://127.0.0.1:${app.server.address().port}` };
}
async function stop(app) {
  await new Promise(resolve => app.server.close(resolve));
  app.db.close();
}
async function request(base, route, { method = 'GET', body, code } = {}) {
  const response = await fetch(base + route, { method, headers: {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(code ? { Authorization: `Bearer ${code}` } : {})
  }, body: body ? JSON.stringify(body) : undefined });
  return { status: response.status, data: await response.json() };
}

test('fluxo integrado com consentimento, elegibilidade, protocolo e persistência', async () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'prodart-test-'));
  const databasePath = path.join(temporary, 'database.sqlite');
  let app = await start(databasePath);
  try {
    const health = await request(app.base, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.fairs, 4);
    const publicBefore = await request(app.base, '/api/artisans');
    assert.equal(publicBefore.data.artisans.length, 4);
    const fairs = await request(app.base, '/api/fairs');
    assert.equal(fairs.data.fairs.length, 4);
    assert.equal(fairs.data.fairs[0].edictVersion, 1);
    assert.throws(() => app.db.prepare('UPDATE edicts SET version = 2 WHERE id = ?').run('ed-marco-zero'), /Edital publicado/);

    const registration = await request(app.base, '/api/artisans', { method: 'POST', body: {
      name: 'Artesã de Teste', craft: 'Cerâmica', neighborhood: 'Várzea',
      story: 'Cerâmica fictícia criada para o teste de integração.', products: ['vasos'], consentPublic: false
    } });
    assert.equal(registration.status, 201);
    const code = registration.data.accessCode;
    assert.match(code, /^ART-[A-F0-9]{32}$/);
    const publicAfter = await request(app.base, '/api/artisans');
    assert.equal(publicAfter.data.artisans.length, 4, 'perfil sem consentimento deve ficar fora do guia');
    assert.equal((await request(app.base, '/api/session', { method: 'POST', body: { accessCode: 'incorreto' } })).status, 401);
    assert.equal((await request(app.base, '/api/session', { method: 'POST', body: { accessCode: code } })).status, 200);
    assert.equal((await request(app.base, '/api/applications')).status, 401);
    assert.equal((await request(app.base, '/api/applications', { method: 'POST', code, body: { fairId: 'boa-vista' } })).status, 403);

    const application = await request(app.base, '/api/applications', { method: 'POST', code, body: { fairId: 'marco-zero' } });
    assert.equal(application.status, 201);
    assert.match(application.data.application.protocol, /^PROD-DEMO-/);
    assert.equal((await request(app.base, '/api/applications', { method: 'POST', code, body: { fairId: 'marco-zero' } })).status, 409);
    assert.equal((await request(app.base, '/api/applications', { code })).data.applications.length, 1);
    assert.equal((await request(app.base, '/api/rotation?fairId=marco-zero', { code })).data.total, 100);

    await stop(app); app = null;
    app = await start(databasePath);
    const persisted = await request(app.base, '/api/applications', { code });
    assert.equal(persisted.data.applications.length, 1);
    assert.equal(persisted.data.applications[0].protocol, application.data.application.protocol);
    assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM audit_log').get().n, 2);
  } finally {
    if (app) await stop(app);
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});
