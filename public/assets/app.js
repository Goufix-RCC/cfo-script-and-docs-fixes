const API_URL = 'https://script.google.com/macros/s/AKfycbzaSIjqsY1vaKO6JvgCJUAAkywsWyMU-N_fPuTePj2rOe0wwQnCHpPdmxDyN6YjkVkG/exec';
const TOKEN_STORAGE_KEY = 'cfo-corrections-token';
const THEME_STORAGE_KEY = 'cfo-theme';
const ASSET_BASE_URL = new URL('.', document.currentScript.src).href.replace(/\/$/, '');

function appendStylesheet(href, options = {}) {
  const link = document.createElement('link');
  link.rel = options.rel || 'stylesheet';
  link.href = href;
  if (options.crossOrigin) link.crossOrigin = options.crossOrigin;
  document.head.append(link);
}

function preserveDocumentTitle(text) {
  const titleElement = document.querySelector('title') || document.createElement('title');
  titleElement.textContent = text;
  document.head.append(titleElement);
}

function renderDocument() {
  document.documentElement.lang = 'pt-BR';
  preserveDocumentTitle('CFO | Central de Correções');
  const themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  themeColor.content = '#0b3d2c';
  document.head.append(themeColor);
  appendStylesheet('https://fonts.googleapis.com', { rel: 'preconnect' });
  appendStylesheet('https://fonts.gstatic.com', { rel: 'preconnect', crossOrigin: 'anonymous' });
  appendStylesheet('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Poppins:wght@400;500;600;700;800&display=swap');
  appendStylesheet(`${ASSET_BASE_URL}/styles.css`);

  document.body.innerHTML = `
    <div class="page-glow" aria-hidden="true"></div>
    <div class="page-shell">
      <header class="topbar">
        <a class="brand" href="/forum" aria-label="Voltar ao fórum do CFO">
          <img src="https://i.imgur.com/7Q1KoaM.png" alt="Brasão do Centro de Formação de Oficiais" referrerpolicy="no-referrer" />
          <span><strong>CFO</strong><small>Central de Correções</small></span>
        </a>
        <div class="header-actions">
          <button id="theme-toggle" class="round-button" type="button" aria-label="Ativar tema escuro">
            <svg class="moon-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path></svg>
            <svg class="sun-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"></path></svg>
          </button>
          <button id="profile-button" class="profile-button" type="button" aria-haspopup="dialog" aria-label="Entrar na área de análise">
            <span><strong id="profile-name">Identificando...</strong><small id="profile-role">CLIQUE PARA ENTRAR</small></span>
            <img id="profile-avatar" src="https://www.habbo.com.br/habbo-imaging/avatarimage?user=Visitante&direction=3&head_direction=3&gesture=sml&size=m&headonly=1" alt="Avatar do usuário" referrerpolicy="no-referrer" />
          </button>
        </div>
      </header>
      <main id="inicio">
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">Estruturas sempre atualizadas</p>
            <h1>Encontrou algo <span>para corrigir?</span></h1>
            <p class="hero-description">Envie ajustes de scripts de aula, scripts de avaliação ou documentos. A equipe responsável fará a análise por aqui.</p>
          </div>
        </section>
        <nav class="view-tabs" aria-label="Áreas da central">
          <button class="view-tab active" type="button" data-view="submission">Nova correção</button>
          <button class="view-tab" type="button" data-view="review">Analisar sugestões <span id="pending-count" class="count-badge" hidden>0</span></button>
        </nav>
        <section id="submission-view" class="content-card view-panel">
          <div class="section-heading">
            <div><p class="eyebrow">Formulário</p><h2>Conte o que precisa mudar</h2></div>
            <p>Preencha os campos com clareza para agilizar a conferência.</p>
          </div>
          <form id="correction-form" class="correction-form">
            <label class="field"><span>Seu nick <b>*</b></span><input name="nick" type="text" maxlength="40" readonly required /><small>Identificado automaticamente pela sua sessão no fórum.</small></label>
            <fieldset class="type-selector">
              <legend>O que você quer corrigir? <b>*</b></legend>
              <div class="type-options">
                <label><input type="radio" name="type" value="Script de aula" required /><span><i>A</i><strong>Script de aula</strong></span></label>
                <label><input type="radio" name="type" value="Script de avaliação" required /><span><i>AV</i><strong>Script de avaliação</strong></span></label>
                <label><input type="radio" name="type" value="Documento" required /><span><i>D</i><strong>Documento</strong></span></label>
              </div>
            </fieldset>
            <label class="field"><span>Local da correção <b>*</b></span><input name="location" type="text" maxlength="180" placeholder="Ex: Ciências Militares, avaliação ou Regimento Interno" required /><small>Informe também a seção, questão ou tópico, se houver.</small></label>
            <label class="field"><span>Síntese <b>*</b></span><textarea name="summary" rows="3" maxlength="600" placeholder="Resuma o motivo da alteração sugerida." required></textarea></label>
            <div class="form-grid form-grid-two text-comparison">
              <label class="field"><span>Trecho atual <b>*</b></span><textarea name="currentText" rows="7" maxlength="5000" placeholder="Cole aqui o conteúdo que está incorreto." required></textarea></label>
              <label class="field corrected-field"><span>Trecho corrigido <b>*</b></span><textarea name="correctedText" rows="7" maxlength="5000" placeholder="Escreva como o conteúdo deve ficar." required></textarea></label>
            </div>
            <div class="form-actions"><p><strong>Revise antes de enviar.</strong> Sua sugestão ficará pendente até a análise.</p><button id="submit-button" class="primary-button" type="submit" disabled>Identificando usuário...</button></div>
          </form>
        </section>
        <section id="review-view" class="content-card view-panel" hidden>
          <div class="review-toolbar">
            <div><p class="eyebrow">Área restrita</p><h2>Sugestões recebidas</h2><p id="review-greeting" class="review-greeting">Entre com seu token para consultar a fila.</p></div>
            <div class="filters" aria-label="Filtrar sugestões"><button class="filter-button active" type="button" data-status="Pendente">Pendentes</button><button class="filter-button" type="button" data-status="Todos">Todas</button></div>
          </div>
          <div id="review-state" class="empty-state"><span class="state-symbol">↗</span><strong>Acesso necessário</strong><p>Clique no avatar no topo e informe seu token de acesso.</p><button id="state-login-button" class="secondary-button" type="button">Informar token</button></div>
          <div id="corrections-list" class="corrections-list"></div>
        </section>
      </main>
      <footer><span>© 2026 DIREITOS RESERVADOS À SUBCOMPANHIA</span><span>DESENVOLVIDO POR <a href="https://wa.me/5541991524262" target="_blank" rel="noreferrer">GOUFIX</a></span></footer>
    </div>
    <dialog id="login-dialog" class="login-dialog">
      <form id="login-form" method="dialog">
        <button class="dialog-close" type="button" aria-label="Fechar">×</button><span class="dialog-icon">CFO</span><p class="eyebrow">Identificação</p><h2>Acessar análises</h2>
        <p>Informe o token registrado na planilha para aprovar ou reprovar sugestões.</p>
        <label class="field"><span>Token de acesso</span><input id="token-input" name="token" type="password" autocomplete="off" placeholder="Cole seu token aqui" required /></label>
        <p id="login-error" class="form-error" role="alert" hidden></p><button id="login-button" class="primary-button full-button" type="submit">Entrar</button><button id="logout-button" class="text-button" type="button" hidden>Remover token salvo</button>
      </form>
    </dialog>
    <dialog id="decision-dialog" class="login-dialog decision-dialog">
      <form id="decision-form">
        <button class="dialog-close decision-close" type="button" aria-label="Fechar">×</button>
        <span id="decision-icon" class="dialog-icon">✓</span>
        <p class="eyebrow">Análise da sugestão</p>
        <h2 id="decision-title">Aprovar correção</h2>
        <p id="decision-description">Você pode registrar uma observação sobre esta decisão.</p>
        <label class="field">
          <span id="decision-note-label">Observação</span>
          <textarea id="decision-note" name="note" rows="4" maxlength="600" placeholder="Escreva uma observação, se necessário."></textarea>
        </label>
        <p id="decision-error" class="form-error" role="alert" hidden></p>
        <div class="dialog-actions">
          <button class="secondary-button decision-cancel" type="button">Cancelar</button>
          <button id="decision-submit" class="primary-button" type="submit">Confirmar aprovação</button>
        </div>
      </form>
    </dialog>
    <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>
  `;
}

renderDocument();

const elements = {
  themeToggle: document.querySelector('#theme-toggle'),
  profileButton: document.querySelector('#profile-button'),
  profileName: document.querySelector('#profile-name'),
  profileRole: document.querySelector('#profile-role'),
  profileAvatar: document.querySelector('#profile-avatar'),
  tabs: [...document.querySelectorAll('.view-tab')],
  submissionView: document.querySelector('#submission-view'),
  reviewView: document.querySelector('#review-view'),
  correctionForm: document.querySelector('#correction-form'),
  nickInput: document.querySelector('[name="nick"]'),
  submitButton: document.querySelector('#submit-button'),
  pendingCount: document.querySelector('#pending-count'),
  filters: [...document.querySelectorAll('.filter-button')],
  reviewGreeting: document.querySelector('#review-greeting'),
  reviewState: document.querySelector('#review-state'),
  correctionsList: document.querySelector('#corrections-list'),
  stateLoginButton: document.querySelector('#state-login-button'),
  loginDialog: document.querySelector('#login-dialog'),
  loginForm: document.querySelector('#login-form'),
  tokenInput: document.querySelector('#token-input'),
  loginButton: document.querySelector('#login-button'),
  loginError: document.querySelector('#login-error'),
  logoutButton: document.querySelector('#logout-button'),
  dialogClose: document.querySelector('.dialog-close'),
  decisionDialog: document.querySelector('#decision-dialog'),
  decisionForm: document.querySelector('#decision-form'),
  decisionClose: document.querySelector('.decision-close'),
  decisionCancel: document.querySelector('.decision-cancel'),
  decisionIcon: document.querySelector('#decision-icon'),
  decisionTitle: document.querySelector('#decision-title'),
  decisionDescription: document.querySelector('#decision-description'),
  decisionNoteLabel: document.querySelector('#decision-note-label'),
  decisionNote: document.querySelector('#decision-note'),
  decisionError: document.querySelector('#decision-error'),
  decisionSubmit: document.querySelector('#decision-submit'),
  toast: document.querySelector('#toast'),
};

const state = {
  token: localStorage.getItem(TOKEN_STORAGE_KEY) || '',
  user: null,
  forumUsername: '',
  corrections: [],
  filter: 'Pendente',
  pendingDecision: null,
};

async function getUsernameFromForum() {
  try {
    const response = await fetch('/forum', { cache: 'no-store' });
    if (!response.ok) return null;
    const html = await response.text();
    const usernameMatch = /_userdata\["username"\]\s*=\s*"([^"]+)"/.exec(html);
    const username = usernameMatch && usernameMatch[1] ? usernameMatch[1].trim() : '';
    return username && username !== 'Convidado' ? username : null;
  } catch {
    return null;
  }
}

function isApiConfigured() {
  return /^https:\/\/script\.google\.com\//.test(API_URL);
}

function getAvatarUrl(username) {
  const parameters = new URLSearchParams({
    user: username || 'Visitante',
    direction: '3',
    head_direction: '3',
    gesture: 'sml',
    size: 'm',
    headonly: '1',
  });
  return `https://www.habbo.com.br/habbo-imaging/avatarimage?${parameters.toString()}`;
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.body.classList.toggle('theme-dark', isDark);
  elements.themeToggle.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => { elements.toast.hidden = true; }, 4200);
}

async function parseResponse(response) {
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Não foi possível concluir a operação.');
  }
  return data;
}

async function apiGet(token, status) {
  if (!isApiConfigured()) throw new Error('Configure a URL do Apps Script no arquivo app.js.');
  const url = new URL(API_URL);
  url.searchParams.set('token', token);
  url.searchParams.set('status', status);
  url.searchParams.set('_', Date.now());
  return parseResponse(await fetch(url, { cache: 'no-store' }));
}

async function apiPost(payload) {
  if (!isApiConfigured()) throw new Error('Configure a URL do Apps Script no arquivo app.js.');
  return parseResponse(await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  }));
}

function switchView(viewName) {
  elements.tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.view === viewName));
  elements.submissionView.hidden = viewName !== 'submission';
  elements.reviewView.hidden = viewName !== 'review';
  if (viewName === 'review' && state.token && state.corrections.length === 0) loadCorrections();
}

function openLogin() {
  elements.tokenInput.value = state.token;
  elements.loginError.hidden = true;
  elements.logoutButton.hidden = !state.token;
  elements.loginDialog.showModal();
  window.setTimeout(() => elements.tokenInput.focus(), 50);
}

function closeLogin() {
  elements.loginDialog.close();
}

function updateProfile() {
  const username = state.forumUsername || 'Visitante';
  elements.profileName.textContent = username;
  elements.profileRole.textContent = state.user ? state.user.role.toUpperCase() : 'CLIQUE PARA ENTRAR';
  elements.profileAvatar.src = getAvatarUrl(username);
  elements.reviewGreeting.textContent = state.user
    ? `Sessão de ${username}. ${state.user.role}.`
    : 'Entre com seu token para consultar a fila.';
}

function setReviewState(title, description, options = {}) {
  elements.reviewState.hidden = false;
  elements.correctionsList.replaceChildren();
  elements.reviewState.querySelector('strong').textContent = title;
  elements.reviewState.querySelector('p').textContent = description;
  elements.reviewState.querySelector('.state-symbol').textContent = options.symbol || '↗';
  elements.stateLoginButton.hidden = options.showLogin === false;
}

function createTextElement(tagName, text, className) {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function createCorrectionCard(correction) {
  const article = document.createElement('article');
  const header = document.createElement('header');
  const title = document.createElement('div');
  const status = createTextElement('span', correction.status, `status-badge ${correction.status.toLocaleLowerCase('pt-BR')}`);
  const body = document.createElement('div');
  const meta = document.createElement('div');
  const comparison = document.createElement('div');
  article.className = 'correction-card';
  title.className = 'correction-title';
  title.append(
    createTextElement('strong', correction.location),
    createTextElement('small', `${correction.nick} • ${correction.createdAt}`),
  );
  header.append(title, status);
  body.className = 'correction-body';
  meta.className = 'correction-meta';
  [correction.type, correction.orderNumber ? `Ordem ${correction.orderNumber}` : 'Sem número de ordem']
    .forEach((value) => meta.append(createTextElement('span', value, 'meta-chip')));
  comparison.className = 'comparison';
  [
    ['Trecho atual', correction.currentText],
    ['Trecho corrigido', correction.correctedText],
  ].forEach(([label, text]) => {
    const block = document.createElement('div');
    block.append(createTextElement('small', label), createTextElement('p', text));
    comparison.append(block);
  });
  body.append(meta, createTextElement('p', correction.summary, 'correction-summary'), comparison);

  if (correction.status === 'Pendente') {
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const rejectButton = createTextElement('button', 'Reprovar', 'action-button reject');
    const approveButton = createTextElement('button', 'Aprovar', 'action-button approve');
    rejectButton.type = approveButton.type = 'button';
    rejectButton.addEventListener('click', () => decideCorrection(correction.id, 'Reprovado'));
    approveButton.addEventListener('click', () => decideCorrection(correction.id, 'Aprovado'));
    actions.append(rejectButton, approveButton);
    body.append(actions);
  } else if (correction.reviewedBy) {
    body.append(createTextElement(
      'p',
      `Analisado por ${correction.reviewedBy} em ${correction.reviewedAt}${correction.reviewNote ? ` • ${correction.reviewNote}` : ''}`,
      'decision-note',
    ));
  }
  article.append(header, body);
  return article;
}

function renderCorrections() {
  elements.reviewState.hidden = state.corrections.length > 0;
  elements.correctionsList.replaceChildren(...state.corrections.map(createCorrectionCard));
  if (state.corrections.length === 0) {
    setReviewState('Fila em dia', 'Nenhuma sugestão encontrada para este filtro.', { symbol: '✓', showLogin: false });
  }
}

async function loadCorrections() {
  if (!state.token) {
    setReviewState('Acesso necessário', 'Clique no avatar no topo e informe seu token de acesso.');
    return;
  }
  setReviewState('Carregando sugestões', 'Consultando a planilha. Isso leva só um instante.', { symbol: '…', showLogin: false });
  try {
    const data = await apiGet(state.token, state.filter);
    state.user = data.user;
    state.corrections = data.corrections || [];
    elements.pendingCount.textContent = data.pendingCount || 0;
    elements.pendingCount.hidden = !data.pendingCount;
    localStorage.setItem(TOKEN_STORAGE_KEY, state.token);
    updateProfile();
    renderCorrections();
  } catch (error) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    state.token = '';
    state.user = null;
    updateProfile();
    setReviewState('Não foi possível acessar', error.message);
  }
}

function decideCorrection(id, status) {
  const isApproval = status === 'Aprovado';
  state.pendingDecision = { id, status };
  elements.decisionIcon.textContent = isApproval ? '✓' : '×';
  elements.decisionIcon.classList.toggle('reject', !isApproval);
  elements.decisionTitle.textContent = isApproval ? 'Aprovar correção' : 'Reprovar correção';
  elements.decisionDescription.textContent = isApproval
    ? 'Confirme a aprovação. Você também pode registrar uma observação.'
    : 'Explique o motivo da reprovação para deixar a decisão registrada.';
  elements.decisionNoteLabel.textContent = isApproval ? 'Observação opcional' : 'Motivo da reprovação';
  elements.decisionNote.placeholder = isApproval
    ? 'Escreva uma observação, se necessário.'
    : 'Informe por que esta sugestão foi reprovada.';
  elements.decisionNote.required = !isApproval;
  elements.decisionNote.value = '';
  elements.decisionError.hidden = true;
  elements.decisionSubmit.textContent = isApproval ? 'Confirmar aprovação' : 'Confirmar reprovação';
  elements.decisionSubmit.classList.toggle('danger-button', !isApproval);
  elements.decisionDialog.showModal();
  window.setTimeout(() => elements.decisionNote.focus(), 50);
}

function closeDecision() {
  elements.decisionDialog.close();
  state.pendingDecision = null;
}

async function submitDecision(event) {
  event.preventDefault();
  if (!state.pendingDecision) return;
  const note = elements.decisionNote.value.trim();
  if (state.pendingDecision.status === 'Reprovado' && !note) {
    elements.decisionError.textContent = 'Informe o motivo da reprovação.';
    elements.decisionError.hidden = false;
    elements.decisionNote.focus();
    return;
  }
  elements.decisionSubmit.disabled = true;
  const originalButtonText = elements.decisionSubmit.textContent;
  elements.decisionSubmit.textContent = 'Salvando...';
  try {
    await apiPost({
      action: 'review',
      token: state.token,
      reviewerNick: state.forumUsername,
      id: state.pendingDecision.id,
      status: state.pendingDecision.status,
      note,
    });
    const completedStatus = state.pendingDecision.status;
    closeDecision();
    showToast(`Sugestão ${completedStatus.toLocaleLowerCase('pt-BR')} com sucesso.`);
    await loadCorrections();
  } catch (error) {
    elements.decisionError.textContent = error.message;
    elements.decisionError.hidden = false;
  } finally {
    elements.decisionSubmit.disabled = false;
    elements.decisionSubmit.textContent = originalButtonText;
  }
}

async function submitCorrection(event) {
  event.preventDefault();
  if (!state.forumUsername) {
    showToast('Entre no fórum com sua conta antes de enviar uma correção.');
    return;
  }
  const formData = new FormData(elements.correctionForm);
  elements.submitButton.disabled = true;
  elements.submitButton.textContent = 'Enviando...';
  try {
    await apiPost({
      action: 'create',
      correction: { ...Object.fromEntries(formData.entries()), nick: state.forumUsername },
    });
    elements.correctionForm.reset();
    elements.nickInput.value = state.forumUsername;
    showToast('Correção enviada. A sugestão já está aguardando análise.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    showToast(error.message);
  } finally {
    elements.submitButton.disabled = false;
    elements.submitButton.textContent = 'Enviar correção';
  }
}

async function submitLogin(event) {
  event.preventDefault();
  state.token = elements.tokenInput.value.trim();
  elements.loginButton.disabled = true;
  elements.loginButton.textContent = 'Validando...';
  elements.loginError.hidden = true;
  try {
    await loadCorrections();
    if (!state.user) throw new Error('Token inválido ou inativo.');
    closeLogin();
    switchView('review');
  } catch (error) {
    elements.loginError.textContent = error.message;
    elements.loginError.hidden = false;
  } finally {
    elements.loginButton.disabled = false;
    elements.loginButton.textContent = 'Entrar';
  }
}

function logout() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  state.token = '';
  state.user = null;
  state.corrections = [];
  elements.pendingCount.hidden = true;
  updateProfile();
  closeLogin();
  setReviewState('Acesso necessário', 'Clique no avatar no topo e informe seu token de acesso.');
}

async function loadForumIdentity() {
  state.forumUsername = await getUsernameFromForum() || '';
  elements.nickInput.value = state.forumUsername;
  elements.submitButton.disabled = !state.forumUsername;
  elements.submitButton.textContent = state.forumUsername ? 'Enviar correção' : 'Entre no fórum para enviar';
  updateProfile();
}

elements.themeToggle.addEventListener('click', toggleTheme);
elements.profileButton.addEventListener('click', openLogin);
elements.stateLoginButton.addEventListener('click', openLogin);
elements.dialogClose.addEventListener('click', closeLogin);
elements.loginDialog.addEventListener('click', (event) => { if (event.target === elements.loginDialog) closeLogin(); });
elements.loginForm.addEventListener('submit', submitLogin);
elements.logoutButton.addEventListener('click', logout);
elements.decisionForm.addEventListener('submit', submitDecision);
elements.decisionClose.addEventListener('click', closeDecision);
elements.decisionCancel.addEventListener('click', closeDecision);
elements.decisionDialog.addEventListener('click', (event) => {
  if (event.target === elements.decisionDialog) closeDecision();
});
elements.correctionForm.addEventListener('submit', submitCorrection);
elements.tabs.forEach((tab) => tab.addEventListener('click', () => switchView(tab.dataset.view)));
elements.filters.forEach((button) => button.addEventListener('click', () => {
  state.filter = button.dataset.status;
  elements.filters.forEach((filterButton) => filterButton.classList.toggle('active', filterButton === button));
  loadCorrections();
}));

const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
applyTheme(storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
updateProfile();
loadForumIdentity();
if (state.token) loadCorrections();
