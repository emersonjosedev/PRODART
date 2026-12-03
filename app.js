const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const formatDate = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const formatPeriod = fair => fair.startsOn === fair.endsOn ? formatDate(fair.startsOn) : `${formatDate(fair.startsOn)} a ${formatDate(fair.endsOn)}`;
const formatTimestamp = stamp => new Date(stamp.replace(' ', 'T') + (stamp.includes('Z') ? '' : 'Z')).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

let fairs = [], artisans = [], opportunities = [], applications = [];
let selectedFair = null, selectedTab = 'opportunities', sessionArtisan = null;
let rotationFair = null;

async function api(path, { method = 'GET', data, authenticated = false } = {}) {
  const headers = {};
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (authenticated) {
    const code = sessionStorage.getItem('prodart-access-code');
    if (!code) throw new Error('Entre no portal antes de continuar.');
    headers.Authorization = `Bearer ${code}`;
  }
  const response = await fetch(path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || 'Não foi possível concluir a operação.');
  return payload;
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 4500);
}

function filteredFairs() {
  const search = $('#fairSearch').value.trim().toLocaleLowerCase('pt-BR');
  const category = $('#fairCategory').value;
  return fairs.filter(fair => (category === 'all' || fair.categories.includes(category)) &&
    (!search || `${fair.name} ${fair.neighborhood} ${fair.place}`.toLocaleLowerCase('pt-BR').includes(search)));
}
function renderFairs() {
  const visible = filteredFairs();
  if (!visible.some(fair => fair.id === selectedFair)) selectedFair = visible[0]?.id || null;
  $('#fairCount').textContent = `${visible.length} ${visible.length === 1 ? 'FEIRA ENCONTRADA' : 'FEIRAS ENCONTRADAS'}`;
  $('#fairCards').innerHTML = visible.length ? visible.map(fair => `<button type="button" class="fair-card ${selectedFair === fair.id ? 'active' : ''}" data-fair="${escapeHtml(fair.id)}" aria-pressed="${selectedFair === fair.id}"><div class="fair-card-head"><h3>${escapeHtml(fair.name)}</h3><span class="badge">Programada</span></div><p><span>◆</span> ${escapeHtml(fair.neighborhood)} · ${formatPeriod(fair)}</p></button>`).join('') : '<p class="empty-state">Nenhuma feira futura encontrada para este filtro.</p>';
  $('#mapMarkers').innerHTML = visible.map((fair, index) => `<button type="button" class="map-marker ${selectedFair === fair.id ? 'active' : ''}" style="left:${fair.x}%;top:${fair.y}%" data-fair="${escapeHtml(fair.id)}" aria-label="Ver ${escapeHtml(fair.name)}"><span>${index + 1}</span></button>`).join('');
  renderFairDetail();
  document.querySelectorAll('[data-fair]').forEach(button => button.addEventListener('click', () => { selectedFair = button.dataset.fair; renderFairs(); }));
}
function renderFairDetail() {
  const fair = fairs.find(item => item.id === selectedFair);
  $('#fairDetail').innerHTML = fair ? `<div><span class="detail-label">FEIRA SELECIONADA</span><h3>${escapeHtml(fair.name)}</h3><p>${escapeHtml(fair.place)} · ${escapeHtml(fair.neighborhood)}</p><p class="updated">Registro atualizado em ${formatTimestamp(fair.updatedAt)} · Presença ainda não confirmada</p></div><div><span class="detail-label">QUANDO E O QUE ENCONTRAR</span><p style="margin-top:9px">${formatPeriod(fair)}<br>${escapeHtml(fair.schedule)}<br>${escapeHtml(fair.categories.join(' · '))}</p></div><div><span class="detail-label">ARTESÃOS PREVISTOS</span><ul>${fair.artisans.length ? fair.artisans.map(person => `<li>${escapeHtml(person.name)}</li>`).join('') : '<li>Informação em atualização</li>'}</ul></div>` : '<p>Selecione uma feira para ver os detalhes.</p>';
}
function renderArtisans() {
  $('#artisanCards').innerHTML = artisans.length ? artisans.map(person => `<article class="artisan-card"><div class="artisan-visual" style="background:${escapeHtml(person.color)}"><span>${escapeHtml(person.initials)}</span></div><div class="artisan-body"><small>${escapeHtml(person.craft.toUpperCase())} · ${escapeHtml(person.neighborhood.toUpperCase())}</small><h3>${escapeHtml(person.name)}</h3><p>${escapeHtml(person.story)}</p><div class="artisan-tags">${person.products.map(product => `<span>${escapeHtml(product)}</span>`).join('')}</div></div></article>`).join('') : '<p>Perfis públicos em atualização.</p>';
}

async function refreshPublic() {
  const [fairData, artisanData, opportunityData] = await Promise.all([api('/api/fairs'), api('/api/artisans'), api('/api/opportunities')]);
  fairs = fairData.fairs; artisans = artisanData.artisans; opportunities = opportunityData.opportunities;
  renderFairs(); renderArtisans();
}
async function refreshApplications() {
  applications = (await api('/api/applications', { authenticated: true })).applications;
}
function setPortalTab(tab) {
  selectedTab = tab;
  document.querySelectorAll('.portal-tabs button').forEach(button => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  renderPortal();
}
function renderPortal() {
  const loggedIn = Boolean(sessionArtisan);
  $('#portalAuth').hidden = loggedIn;
  $('#portalDashboard').hidden = !loggedIn;
  $('#portalGreeting').textContent = loggedIn ? `Olá, ${sessionArtisan.name.split(' ')[0]}` : 'Acesse o portal';
  if (!loggedIn) return;
  $('#profileSummary').textContent = `${sessionArtisan.name} · ${sessionArtisan.craft}`;
  $('#portalStats').innerHTML = `<div><strong>${sessionArtisan.consentPublic ? 'Sim' : 'Não'}</strong><span>perfil no guia público</span></div><div><strong>${applications.length}</strong><span>candidaturas registradas</span></div><div><strong>${sessionArtisan.participations}</strong><span>participações anteriores</span></div>`;
  if (selectedTab === 'opportunities') {
    $('#portalContent').innerHTML = opportunities.length ? opportunities.map(fair => {
      const existing = applications.some(item => item.fairId === fair.id);
      const eligible = fair.categories.includes(sessionArtisan.craft);
      return `<div class="opportunity"><div><strong>${escapeHtml(fair.name)}</strong><span>${formatPeriod(fair)} · ${fair.spots} vagas · Prazo ${formatDate(fair.deadline)} · Edital demonstrativo v${fair.edictVersion}</span></div><button type="button" data-apply="${escapeHtml(fair.id)}" ${existing || !eligible ? 'disabled' : ''}>${existing ? 'Inscrito' : eligible ? 'Candidatar-se' : 'Categoria incompatível'}</button></div>`;
    }).join('') : '<p class="rotation-note">Não há oportunidades abertas neste momento.</p>';
    $('#portalContent').innerHTML += '<p class="criteria-note">A candidatura é de teste. O protocolo e a versão dos critérios ficam gravados no banco; não há seleção oficial.</p>';
    document.querySelectorAll('[data-apply]').forEach(button => button.addEventListener('click', () => apply(button.dataset.apply)));
  } else if (selectedTab === 'applications') {
    $('#portalContent').innerHTML = applications.length ? applications.map(item => `<div class="application-row"><div><strong>${escapeHtml(item.fairName)}</strong><small>Protocolo ${escapeHtml(item.protocol)} · ${formatTimestamp(item.createdAt)} · Critérios v${item.edictVersion}</small></div><span>Recebida</span></div>`).join('') : '<p class="rotation-note">Você ainda não tem candidaturas. Consulte a aba Oportunidades.</p>';
  } else renderRotation();
}
async function renderRotation() {
  const fair = opportunities.find(item => item.id === rotationFair) || opportunities[0];
  if (!fair) { $('#portalContent').innerHTML = '<p class="rotation-note">Não há oportunidade aberta para simular o rodízio.</p>'; return; }
  rotationFair = fair.id;
  $('#portalContent').innerHTML = `<label class="field-label" for="rotationFair">Feira</label><select id="rotationFair" class="wide-select">${opportunities.map(item => `<option value="${escapeHtml(item.id)}" ${item.id === fair.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select><div id="rotationResult"><p class="rotation-note">Calculando critérios...</p></div>`;
  $('#rotationFair').addEventListener('change', event => { rotationFair = event.target.value; renderRotation(); });
  try {
    const result = await api(`/api/rotation?fairId=${encodeURIComponent(fair.id)}`, { authenticated: true });
    if (selectedTab !== 'rotation' || rotationFair !== fair.id) return;
    $('#rotationResult').innerHTML = result.eligible ? `<p class="rotation-note">Simulação individual para ${escapeHtml(fair.name)}. Não representa posição nem resultado oficial.</p><table class="rotation-table"><thead><tr><th>Critério</th><th>Pontos</th></tr></thead><tbody><tr><td>Cadastro regular</td><td>${result.points.cadastro}</td></tr><tr><td>Rodízio (${result.participations} participações)</td><td>${result.points.rodizio}</td></tr><tr><td>Aderência à categoria</td><td>${result.points.categoria}</td></tr><tr><td>Candidatura no prazo</td><td>${result.points.prazo}</td></tr><tr class="selected"><td>Total ilustrativo</td><td>${result.total}</td></tr></tbody></table><p class="criteria-note">Versão ${result.edictVersion} dos critérios demonstrativos. Regras reais exigem validação e publicação institucional.</p>` : '<p class="rotation-note">Sua categoria não é elegível para esta feira.</p>';
  } catch (error) { $('#rotationResult').textContent = error.message; }
}
async function apply(fairId) {
  try {
    const result = await api('/api/applications', { method: 'POST', data: { fairId }, authenticated: true });
    await refreshApplications(); renderPortal();
    showToast(`Candidatura de teste recebida. Protocolo ${result.application.protocol}`);
  } catch (error) { showToast(error.message); }
}
async function login(code) {
  const result = await api('/api/session', { method: 'POST', data: { accessCode: code } });
  sessionStorage.setItem('prodart-access-code', code);
  sessionArtisan = result.artisan;
  await refreshApplications();
  setPortalTab('opportunities');
}

$('#fairSearch').addEventListener('input', renderFairs);
$('#fairCategory').addEventListener('change', renderFairs);
$('#loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  try { await login(new FormData(event.currentTarget).get('accessCode').trim()); }
  catch (error) { showToast(error.message); }
});
$('#demoLogin').addEventListener('click', async () => {
  try { await login('DEMO-ANA-2026'); showToast('Perfil fictício aberto.'); }
  catch (error) { showToast(error.message); }
});
$('#registrationForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  try {
    const result = await api('/api/artisans', { method: 'POST', data: {
      name: String(data.get('name')).trim(), craft: String(data.get('craft')).trim(),
      neighborhood: String(data.get('neighborhood')).trim(), story: String(data.get('story')).trim(),
      products: String(data.get('products')).split(',').map(item => item.trim()).filter(Boolean),
      consentPublic: data.has('consent')
    } });
    $('#accessCodeReceipt').hidden = false;
    $('#accessCodeReceipt').innerHTML = `<strong>Cadastro de teste criado.</strong><p>Guarde seu código de acesso. Ele será mostrado uma única vez:</p><code>${escapeHtml(result.accessCode)}</code><p>O código já foi preenchido no campo de entrada acima.</p>`;
    $('#loginForm input[name="accessCode"]').value = result.accessCode;
    $('#signupDetails').open = false;
    form.reset();
    await refreshPublic();
    showToast('Cadastro de teste salvo no banco de dados.');
  } catch (error) { showToast(error.message); }
});
$('#logoutButton').addEventListener('click', () => {
  sessionStorage.removeItem('prodart-access-code');
  sessionArtisan = null; applications = [];
  renderPortal();
});
document.querySelectorAll('.portal-tabs button').forEach(button => button.addEventListener('click', () => setPortalTab(button.dataset.tab)));
$('#menuButton').addEventListener('click', () => {
  const open = $('.main-nav').classList.toggle('open');
  $('#menuButton').setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => {
  $('.main-nav').classList.remove('open');
  $('#menuButton').setAttribute('aria-expanded', 'false');
}));

async function initialize() {
  try {
    await refreshPublic();
    const code = sessionStorage.getItem('prodart-access-code');
    if (code) { try { await login(code); } catch { sessionStorage.removeItem('prodart-access-code'); } }
    renderPortal();
  } catch (error) {
    $('#fairCards').innerHTML = '<p class="empty-state">O servidor de dados não respondeu. Inicie o projeto com npm start.</p>';
    showToast(`Falha ao carregar dados: ${error.message}`);
  }
}
initialize();
