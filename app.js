const DEFAULT_ROLES = [
  { name: 'Manager', rate: 120, count: 0 },
  { name: 'Senior',  rate: 100, count: 0 },
  { name: 'Mid',     rate:  70, count: 0 },
  { name: 'Junior',  rate:  50, count: 0 },
];

const state = {
  roles: DEFAULT_ROLES.map(r => ({ ...r })),
  startTime: null,
  pausedAt: null,
  totalPausedMs: 0,
  isRunning: false,
  currency: 'PLN',
};

let renderLoop = null;

// ── localStorage ──

function saveRoles() {
  try {
    localStorage.setItem('meetingCost:roles', JSON.stringify(state.roles));
  } catch (_) {}
}

function saveSettings() {
  try {
    localStorage.setItem('meetingCost:settings', JSON.stringify({ currency: state.currency }));
  } catch (_) {}
}

function loadState() {
  try {
    const roles = JSON.parse(localStorage.getItem('meetingCost:roles'));
    if (Array.isArray(roles) && roles.length > 0) state.roles = roles;
  } catch (_) {}
  try {
    const settings = JSON.parse(localStorage.getItem('meetingCost:settings'));
    if (settings && typeof settings.currency === 'string') state.currency = settings.currency;
  } catch (_) {}
}

// ── Views ──

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

// ── Formatting ──

function formatCurrency(amount, currency) {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: currency || state.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatRate(amount) {
  return new Intl.NumberFormat('pl-PL', {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (h > 0) return `${h}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

// ── Timer ──

function getElapsedMs() {
  if (!state.startTime) return 0;
  const end = state.isRunning ? Date.now() : state.pausedAt;
  return end - state.startTime - state.totalPausedMs;
}

function startMeeting() {
  state.startTime = Date.now();
  state.pausedAt = null;
  state.totalPausedMs = 0;
  state.isRunning = true;
  showView('view-active');
  startLoop();
  render();
}

function pauseMeeting() {
  if (!state.isRunning) return;
  state.pausedAt = Date.now();
  state.isRunning = false;
  stopLoop();
  render();
}

function resumeMeeting() {
  if (state.isRunning) return;
  state.totalPausedMs += Date.now() - state.pausedAt;
  state.pausedAt = null;
  state.isRunning = true;
  startLoop();
  render();
}

function resetMeeting() {
  state.startTime = null;
  state.pausedAt = null;
  state.totalPausedMs = 0;
  state.isRunning = false;
  stopLoop();
  showView('view-setup');
  renderSetup();
}

// ── Cost calculation ──

function calcTotalHourlyRate() {
  return state.roles.reduce((s, r) => s + r.rate * r.count, 0);
}

function calcCost() {
  const totalHourlyRate = calcTotalHourlyRate();
  const elapsedMs = getElapsedMs();
  return totalHourlyRate * (elapsedMs / 3_600_000);
}

// ── Render loop ──

function startLoop() {
  renderLoop = setInterval(render, 300);
}

function stopLoop() {
  clearInterval(renderLoop);
  renderLoop = null;
}

// ── Render: active view ──

function render() {
  const cost = calcCost();
  const elapsed = getElapsedMs();
  const totalCount = state.roles.reduce((s, r) => s + r.count, 0);
  const hourlyRate = calcTotalHourlyRate();

  document.getElementById('display-cost').textContent = formatCurrency(cost);
  document.getElementById('display-time').textContent = formatTime(elapsed);
  document.getElementById('display-stats').textContent =
    `${totalCount} participants · ${formatRate(hourlyRate)} ${state.currency}/h`;

  document.getElementById('btn-pause').textContent = state.isRunning ? 'PAUSE' : 'RESUME';
}

// ── Render: setup view ──

function renderSetup() {
  const container = document.getElementById('role-tiles');
  container.innerHTML = '';

  state.roles.forEach((role, i) => {
    const tile = document.createElement('div');
    tile.className = 'role-tile';

    const nameEl = document.createElement('span');
    nameEl.className = 'role-name';
    nameEl.textContent = role.name;

    const controls = document.createElement('div');
    controls.className = 'role-controls';

    const btnDec = document.createElement('button');
    btnDec.className = 'btn-count btn-decrement';
    btnDec.dataset.index = i;
    btnDec.textContent = '−';
    btnDec.setAttribute('aria-label', `Decrease ${role.name} count`);

    const countEl = document.createElement('span');
    countEl.className = 'role-count';
    countEl.textContent = role.count;

    const btnInc = document.createElement('button');
    btnInc.className = 'btn-count btn-increment';
    btnInc.dataset.index = i;
    btnInc.textContent = '+';
    btnInc.setAttribute('aria-label', `Increase ${role.name} count`);

    controls.appendChild(btnDec);
    controls.appendChild(countEl);
    controls.appendChild(btnInc);

    tile.appendChild(nameEl);
    tile.appendChild(controls);
    container.appendChild(tile);
  });

  updateSetupStats();
}

function updateSetupStats() {
  const totalCount = state.roles.reduce((s, r) => s + r.count, 0);
  const totalRate = calcTotalHourlyRate();

  document.getElementById('setup-total-count').textContent =
    `${totalCount} participant${totalCount !== 1 ? 's' : ''}`;
  document.getElementById('setup-total-rate').textContent =
    `${formatCurrency(totalRate)}/h`;
  document.getElementById('btn-start').disabled = totalCount === 0;
}

// ── Render: settings view ──

function renderSettings() {
  const container = document.getElementById('settings-roles');
  container.innerHTML = '';

  state.roles.forEach((role, i) => {
    const row = document.createElement('div');
    row.className = 'settings-row';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'settings-input settings-name';
    nameInput.dataset.index = i;
    nameInput.value = role.name;
    nameInput.setAttribute('aria-label', `Role ${i + 1} name`);

    const rateInput = document.createElement('input');
    rateInput.type = 'number';
    rateInput.className = 'settings-input settings-rate';
    rateInput.dataset.index = i;
    rateInput.value = role.rate;
    rateInput.min = '1';
    rateInput.setAttribute('aria-label', `${role.name} hourly rate`);

    row.appendChild(nameInput);
    row.appendChild(rateInput);
    container.appendChild(row);
  });

  document.getElementById('currency-select').value = state.currency;
}

// ── Event handlers ──

function onCountChange(e) {
  const btn = e.target.closest('.btn-count');
  if (!btn) return;
  const i = parseInt(btn.dataset.index, 10);
  if (btn.classList.contains('btn-increment')) {
    state.roles[i].count += 1;
  } else if (btn.classList.contains('btn-decrement')) {
    state.roles[i].count = Math.max(0, state.roles[i].count - 1);
  }
  saveRoles();
  renderSetup();
}

function onSettingsInput(e) {
  const input = e.target.closest('.settings-input');
  if (!input) return;
  const i = parseInt(input.dataset.index, 10);
  if (input.classList.contains('settings-name')) {
    state.roles[i].name = input.value;
  } else if (input.classList.contains('settings-rate')) {
    const v = parseFloat(input.value);
    if (!isNaN(v) && v > 0) state.roles[i].rate = v;
  }
  saveRoles();
}

function initEvents() {
  document.getElementById('role-tiles').addEventListener('click', onCountChange);

  document.getElementById('btn-start').addEventListener('click', () => {
    const total = state.roles.reduce((s, r) => s + r.count, 0);
    if (total === 0) return;
    startMeeting();
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    if (state.isRunning) {
      pauseMeeting();
    } else {
      resumeMeeting();
    }
  });

  document.getElementById('btn-reset').addEventListener('click', resetMeeting);

  document.getElementById('btn-settings').addEventListener('click', () => {
    renderSettings();
    showView('view-settings');
  });

  document.getElementById('btn-back').addEventListener('click', () => {
    showView('view-setup');
    renderSetup();
  });

  document.getElementById('settings-roles').addEventListener('input', onSettingsInput);

  document.getElementById('currency-select').addEventListener('change', e => {
    state.currency = e.target.value;
    saveSettings();
    updateSetupStats();
  });
}

// ── Init ──

function init() {
  loadState();
  initEvents();
  showView('view-setup');
  renderSetup();
}

init();
