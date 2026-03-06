/* ═══════════════════════════════════════
   SEELY BANK — app.js
   ═══════════════════════════════════════ */

'use strict';

/* ─── SPECIAL THEME DEFINITIONS ─── */
const SPECIAL_THEMES = {
  'Стандартна': {
    special: null,
    gradient: 'linear-gradient(135deg, #0E8FEB 0%, #C81E51 100%)',
    icon: '⚙️'
  },
  'Океан': {
    special: 'ocean',
    gradient: 'linear-gradient(135deg,#0077B6,#00B4D8)',
    icon: '🌊'
  },
  'Захід сонця': {
    special: 'sunset',
    gradient: 'linear-gradient(135deg,#FF6B35,#F7C59F)',
    icon: '🌅'
  },
  'Ліс': {
    special: 'forest',
    gradient: 'linear-gradient(135deg,#2D6A4F,#74C69D)',
    icon: '🌿'
  },
  'Космос': {
    special: 'space',
    gradient: 'linear-gradient(135deg,#10002B,#5A189A)',
    icon: '🚀'
  },
  'Вишня': {
    special: 'cherry',
    gradient: 'linear-gradient(135deg,#C81E51,#FF6B9D)',
    icon: '🌸'
  },
  'Пісок': {
    special: 'sand',
    gradient: 'linear-gradient(135deg,#C8A96E,#F5DEB3)',
    icon: '🏜️'
  },
};

/* Card skin to registered card type mapping */
const CARD_TYPE_SKIN = {
  blue:  'skin-blue',
  black: 'skin-dark',
  kids:  'skin-pink',
};

/* ─── STATE ─── */
const state = {
  theme: 'dark',
  specialTheme: null,
  isLoggedIn: false,
  currentPage: 'main',
  currentStep: 1,
  selectedCard: 'blue',
  balance: 24850,
  points: 12480,
  activeCardSkin: 'skin-blue',
  purchasedThemes: [],       // names of purchased special themes (not 'Стандартна')
  purchasedCardSkins: [],    // CSS skin classes
  userData: { firstName: 'Олексій', lastName: 'Коваленко', email: '', password: '' },
  transactions: [
    { icon: '📖', name: 'Seely Library — Сезон 1, Розділ 4',  date: '04 лип, 18:12', amount: -89,    points: 267  },
    { icon: '🛒', name: 'Сільпо',                              date: '04 лип, 14:23', amount: -342,   points: 342  },
    { icon: '📖', name: 'Seely Library — Сезон 2, Розділ 1',  date: '04 лип, 10:55', amount: -99,    points: 297  },
    { icon: '💰', name: 'Зарплата',                            date: '03 лип, 09:00', amount: +18000, points: 0    },
    { icon: '📖', name: 'Seely Library — Сезон 1, Розділ 16', date: '02 лип, 21:30', amount: -89,    points: 267  },
    { icon: '🏥', name: 'Аптека',                              date: '02 лип, 16:45', amount: -215,   points: 215  },
    { icon: '🚖', name: 'Uklon',                               date: '02 лип, 08:30', amount: -87,    points: 87   },
    { icon: '📖', name: 'Seely Library — Сезон 1, Розділ 7',  date: '01 лип, 22:05', amount: -89,    points: 267  },
    { icon: '🍕', name: 'Dominos Pizza',                       date: '01 лип, 20:10', amount: -389,   points: 389  },
    { icon: '📖', name: 'Seely Library — Сезон 2, Розділ 3',  date: '30 чер, 19:40', amount: -99,    points: 297  },
    { icon: '💡', name: 'Комунальні',                          date: '30 чер, 11:00', amount: -780,   points: 780  },
  ],
  pointsHistory: [
    { icon: '📖', name: 'Seely Library — ×3 бали (партнер)',  date: '04 лип', pts: +267 },
    { icon: '🛒', name: 'Сільпо — кешбек',                    date: '04 лип', pts: +342 },
    { icon: '📖', name: 'Seely Library — ×3 бали (партнер)',  date: '04 лип', pts: +297 },
    { icon: '📖', name: 'Seely Library — ×3 бали (партнер)',  date: '02 лип', pts: +267 },
    { icon: '🏥', name: 'Аптека — кешбек',                    date: '02 лип', pts: +215 },
    { icon: '🚖', name: 'Uklon — кешбек',                     date: '02 лип', pts: +87  },
    { icon: '🎁', name: 'Бонус за реєстрацію',                date: '01 лип', pts: +500 },
    { icon: '🎨', name: 'Тема «Темна ніч»',                   date: '28 чер', pts: -800 },
  ],
};

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme   = localStorage.getItem('seely-theme')   || 'dark';
  const savedSpecial = localStorage.getItem('seely-special')  || null;
  applyTheme(savedTheme, false);
  if (savedSpecial) applySpecialTheme(savedSpecial, false);

  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });

  const now = new Date();
  const el  = document.getElementById('cabDate');
  if (el) el.textContent = now.toLocaleDateString('uk-UA', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  renderTransactions();
  renderPointsHistory();
  updatePointsDisplay();
  updateTransferTotal();

  const ta = document.getElementById('transferAmount');
  if (ta) ta.addEventListener('input', updateTransferTotal);

  const firstCard = document.querySelector('.card-choice[data-card="blue"]');
  if (firstCard) firstCard.classList.add('selected');

  // Build special themes list (Стандартна is always there)
  refreshSpecialThemesList();

  // Apply saved language
  const savedLang = localStorage.getItem('seely-lang') || 'uk';
  if (savedLang !== 'uk') {
    state.lang = savedLang;
    const langSel = document.getElementById('langSelect');
    if (langSel) langSel.value = savedLang;
    applyTranslations();
  }
});

/* ─── BASE THEME ─── */
function applyTheme(theme, animate) {
  if (animate === undefined) animate = true;
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('seely-theme', theme);

  const isDark = theme === 'dark';
  const icon   = isDark ? '🌙' : '☀️';
  ['themeIcon','themeIcon2','themeIcon3'].forEach(id => {
    const iconEl = document.getElementById(id);
    if (!iconEl) return;
    if (animate) {
      iconEl.style.transition = 'transform 0.35s ease';
      iconEl.style.transform  = 'rotate(360deg) scale(1.3)';
      setTimeout(() => { iconEl.style.transform = 'rotate(0deg) scale(1)'; }, 360);
    }
    iconEl.textContent = icon;
  });

  const lbl = document.getElementById('themeSettingsLabel');
  if (lbl) lbl.textContent = isDark ? 'Темна тема' : 'Світла тема';
}

function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

/* ─── SPECIAL THEME ─── */
function applySpecialTheme(name, animate) {
  if (animate === undefined) animate = true;
  const meta = SPECIAL_THEMES[name];
  if (!meta) return;

  state.specialTheme = name;

  // Set or remove data-special attribute
  if (meta.special) {
    document.documentElement.setAttribute('data-special', meta.special);
  } else {
    document.documentElement.removeAttribute('data-special');
  }
  localStorage.setItem('seely-special', name);

  // Update active state in settings list
  document.querySelectorAll('.st-theme-item').forEach(item => {
    item.classList.toggle('active-theme', item.dataset.themeName === name);
  });

  if (animate) {
    showToast('✨ Тема «' + name + '» застосована!', 'success');
  }
}

/* ─── PAGE ROUTING ─── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) { page.classList.add('active'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  state.currentPage = id;

  const mainLinks = document.getElementById('mainNavLinks');
  if (mainLinks) mainLinks.style.display = (id === 'main') ? 'flex' : 'none';

  // Update nav main button
  const navBtn = document.getElementById('navMainBtn');
  if (navBtn) {
    if (state.isLoggedIn) {
      navBtn.textContent = t('navCabinet');
      navBtn.onclick = function() { showPage('cabinet'); };
    } else {
      navBtn.textContent = t('navOpen');
      navBtn.onclick = function() { showPage('register'); };
    }
  }

  if (id === 'cabinet') {
    // Restore saved card skin
    const savedSkin = localStorage.getItem('seely-card-skin');
    if (savedSkin) state.activeCardSkin = savedSkin;

    cabSection('overview');
    updateCabinetUserName();
    updatePointsDisplay();
    renderTransactions();
    updateOverviewCard();
    initCardSkins();
    populateSettings();
    applyTranslations();
  }
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
  window.scrollTo({ top, behavior: 'smooth' });
}

/* ─── REGISTRATION ─── */
function goStep(n) {
  const current = state.currentStep;
  if (n > current) {
    if (current === 1) {
      const fn = document.getElementById('firstName').value.trim();
      const ln = document.getElementById('lastName').value.trim();
      const ph = document.getElementById('phone').value.trim();
      const em = document.getElementById('email').value.trim();
      const bd = document.getElementById('birthDate').value;
      if (!fn || !ln || !ph || !em || !bd) { showToast('Будь ласка, заповніть всі поля', 'error'); return; }
      state.userData.firstName = fn;
      state.userData.lastName  = ln;
    }
    if (current === 2) {
      const addr = document.getElementById('address').value.trim();
      const ipn  = document.getElementById('ipn').value.trim();
      if (!addr || ipn.length < 10) { showToast('Заповніть адресу та ІПН', 'error'); return; }
    }
  }
  document.getElementById('form-step-' + current).classList.remove('active');
  document.getElementById('step-ind-' + current).classList.remove('active');
  if (n > current) document.getElementById('step-ind-' + current).classList.add('done');
  state.currentStep = n;
  document.getElementById('form-step-' + n).classList.add('active');
  document.getElementById('step-ind-' + n).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectCard(type) {
  state.selectedCard = type;
  document.querySelectorAll('.card-choice').forEach(el => el.classList.toggle('selected', el.dataset.card === type));
  const card = document.getElementById('rcpCard');
  if (card) card.className = 'rcp-card ' + (type === 'blue' ? '' : type);
}

function updateCardName() {
  const first = document.getElementById('firstName').value.trim();
  const last  = document.getElementById('lastName').value.trim();
  const el    = document.getElementById('rcpName');
  if (el) el.textContent = (first || last) ? (first + ' ' + last).toUpperCase() : "ІМ'Я ПРІЗВИЩЕ";
}

function completeRegistration() {
  const p1 = document.getElementById('password').value;
  const p2 = document.getElementById('password2').value;
  if (!p1 || p1.length < 8) { showToast('Пароль має містити щонайменше 8 символів', 'error'); return; }
  if (p1 !== p2)             { showToast('Паролі не збігаються', 'error'); return; }
  if (!document.getElementById('terms').checked) { showToast('Погодьтеся з умовами використання', 'error'); return; }
  const fn = document.getElementById('firstName').value.trim();
  const ln = document.getElementById('lastName').value.trim();
  const em = document.getElementById('email').value.trim();
  if (fn) state.userData.firstName = fn;
  if (ln) state.userData.lastName  = ln;
  if (em) state.userData.email     = em;
  state.userData.password = p1;

  // Set default card skin based on chosen card
  state.activeCardSkin = CARD_TYPE_SKIN[state.selectedCard] || 'skin-blue';
  localStorage.setItem('seely-card-skin', state.activeCardSkin);

  state.isLoggedIn = true;
  showPage('cabinet');
  showToast('🎉 Вітаємо! Рахунок успішно відкрито!', 'success');
  setTimeout(() => {
    state.currentStep = 1;
    document.querySelectorAll('.form-step').forEach((s,i) => s.classList.toggle('active', i === 0));
    document.querySelectorAll('.step').forEach((s,i) => { s.classList.remove('active','done'); if (i===0) s.classList.add('active'); });
  }, 500);
}

/* ─── CABINET ─── */
function cabSection(id) {
  document.querySelectorAll('.cab-section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('cab-' + id);
  if (sec) sec.classList.add('active');
  document.querySelectorAll('.cab-tab').forEach(t => t.classList.remove('active'));
  const map = { overview:0, transfer:1, exchange:2, deposits:3, silyubaly:4, settings:5 };
  const items = document.querySelectorAll('.cab-tab');
  if (items[map[id]]) items[map[id]].classList.add('active');
}

/* ─── CARD SKINS ─── */
/**
 * Show ONLY the skin that matches the registered card type,
 * plus any purchased skins. Hide all others.
 */
function initCardSkins() {
  const defaultSkin = CARD_TYPE_SKIN[state.selectedCard] || 'skin-blue';
  // Restore saved skin, but only if it's the default or a purchased one
  const savedSkin = localStorage.getItem('seely-card-skin');
  if (savedSkin && (savedSkin === defaultSkin || state.purchasedCardSkins.includes(savedSkin))) {
    state.activeCardSkin = savedSkin;
  } else {
    state.activeCardSkin = defaultSkin;
  }

  document.querySelectorAll('.cskin-btn').forEach(btn => {
    const skin = btn.dataset.skin;
    const isDefault   = skin === defaultSkin;
    const isPurchased = state.purchasedCardSkins.includes(skin);
    btn.style.display = (isDefault || isPurchased) ? '' : 'none';
    btn.classList.toggle('active', skin === state.activeCardSkin);
  });

  updateOverviewCard();
}

function populateSettings() {
  const fn = document.getElementById('settingsFirstName');
  const ln = document.getElementById('settingsLastName');
  const em = document.getElementById('settingsEmail');
  if (fn) fn.value = state.userData.firstName || '';
  if (ln) ln.value = state.userData.lastName  || '';
  if (em) em.value = state.userData.email     || '';
}

function saveProfile() {
  const fn = document.getElementById('settingsFirstName')?.value.trim();
  const ln = document.getElementById('settingsLastName')?.value.trim();
  const em = document.getElementById('settingsEmail')?.value.trim();
  if (!fn || !ln) { showToast("Ім'я та прізвище не можуть бути порожніми", 'error'); return; }
  state.userData.firstName = fn;
  state.userData.lastName  = ln;
  if (em) state.userData.email = em;
  updateCabinetUserName();
  updateOverviewCard();
  showToast('✅ Профіль оновлено', 'success');
}

function changePassword() {
  const oldPass  = document.getElementById('settingsOldPass')?.value;
  const newPass  = document.getElementById('settingsNewPass')?.value;
  const newPass2 = document.getElementById('settingsNewPass2')?.value;

  if (!oldPass || !newPass || !newPass2) { showToast('Заповніть всі поля', 'error'); return; }
  if (oldPass !== state.userData.password) { showToast('❌ Поточний пароль невірний', 'error'); return; }
  if (newPass.length < 8) { showToast('Новий пароль має бути щонайменше 8 символів', 'error'); return; }
  if (newPass !== newPass2) { showToast('Паролі не збігаються', 'error'); return; }

  state.userData.password = newPass;
  document.getElementById('settingsOldPass').value  = '';
  document.getElementById('settingsNewPass').value  = '';
  document.getElementById('settingsNewPass2').value = '';
  showToast('✅ Пароль успішно змінено!', 'success');
}

function updateCabinetUserName() {
  const el = document.getElementById('cabUserName');
  if (el) el.textContent = state.userData.firstName || 'Олексію';
  const ct = document.getElementById('cabCardType');
  if (ct) ct.textContent = { blue:'Seely Blue', black:'Seely Black', kids:'Seely Kids' }[state.selectedCard] || 'Seely Blue';
}

function updateOverviewCard() {
  const card   = document.getElementById('ovCard');
  const holder = document.getElementById('ovCardHolder');
  const name   = document.getElementById('ovCardName');
  if (!card) return;
  card.className = 'ov-card ' + state.activeCardSkin;
  const cardNames = { blue:'Seely Blue', black:'Seely Black', kids:'Seely Kids' };
  if (name)   name.textContent   = cardNames[state.selectedCard] || 'Seely Blue';
  if (holder) holder.textContent = (state.userData.firstName + ' ' + state.userData.lastName).toUpperCase();
}

function toggleSkinPicker() {
  const picker = document.getElementById('cardSkinPicker');
  if (!picker) return;
  const isVisible = picker.style.display !== 'none';
  picker.style.display = isVisible ? 'none' : 'block';
}

function selectCardSkin(btn) {
  state.activeCardSkin = btn.dataset.skin;
  localStorage.setItem('seely-card-skin', state.activeCardSkin);
  document.querySelectorAll('.cskin-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateOverviewCard();
}

/* ─── TRANSACTIONS ─── */
function renderTransactions() {
  const list = document.getElementById('txList');
  if (!list) return;
  list.innerHTML = state.transactions.map(tx =>
    '<div class="tx-item">' +
      '<div class="txi-icon">' + tx.icon + '</div>' +
      '<div class="txi-info">' +
        '<div class="txi-name">' + tx.name + '</div>' +
        '<div class="txi-date">' + tx.date + '</div>' +
        (tx.points > 0 ? '<div class="txi-points">+' + tx.points + ' силю-балів</div>' : '') +
      '</div>' +
      '<div class="txi-amount ' + (tx.amount < 0 ? 'minus' : 'plus') + '">' +
        (tx.amount > 0 ? '+' : '') + '₴' + Math.abs(tx.amount).toLocaleString('uk-UA') +
      '</div>' +
    '</div>'
  ).join('');
}

function renderPointsHistory() {
  const list = document.getElementById('phList');
  if (!list) return;
  list.innerHTML = state.pointsHistory.map(ph =>
    '<div class="ph-item">' +
      '<div class="ph-icon">' + ph.icon + '</div>' +
      '<div class="ph-info">' +
        '<div class="ph-name">' + ph.name + '</div>' +
        '<div class="ph-date">' + ph.date + '</div>' +
      '</div>' +
      '<div class="ph-pts">' + (ph.pts > 0 ? '+' : '') + ph.pts + ' балів</div>' +
    '</div>'
  ).join('');
}

function updatePointsDisplay() {
  const pa = document.getElementById('pointsAmount');
  if (pa) pa.textContent = state.points.toLocaleString('uk-UA') + ' балів';
  const pb = document.getElementById('cabPointsDisplay');
  if (pb) pb.textContent = state.points.toLocaleString('uk-UA');
  const eq = document.getElementById('pointsEquiv');
  if (eq) eq.textContent = '≈ ₴ ' + (state.points * 0.01).toFixed(2);
}

/* ─── TRANSFER ─── */
function transferTab(btn, id) {
  document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ftab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const c = document.getElementById('tab-' + id);
  if (c) c.classList.add('active');
}

function updateTransferTotal() {
  const amount = parseFloat(document.getElementById('transferAmount')?.value) || 0;
  const el = document.getElementById('transferFinal');
  if (el) el.textContent = '₴' + amount.toLocaleString('uk-UA', { minimumFractionDigits: 2 });
}

function doTransfer() {
  const amountEl = document.getElementById('transferAmount');
  const amount   = parseFloat(amountEl?.value) || 0;
  if (amount <= 0)            { showToast('Введіть суму переказу', 'error'); return; }
  if (amount > state.balance) { showToast('Недостатньо коштів', 'error'); return; }
  state.balance -= amount;
  updateBalanceDisplay();
  state.transactions.unshift({
    icon:'↗️', name:'Переказ',
    date: new Date().toLocaleDateString('uk-UA',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),
    amount: -amount, points: Math.floor(amount)
  });
  state.points += Math.floor(amount);
  updatePointsDisplay();
  renderTransactions();
  if (amountEl) amountEl.value = '';
  updateTransferTotal();
  showToast('✅ Переказ ₴' + amount.toLocaleString('uk-UA') + ' виконано успішно', 'success');
  setTimeout(() => cabSection('overview'), 1500);
}

function updateBalanceDisplay() {
  const el    = document.getElementById('mainBalance');
  const cents = document.getElementById('balanceCents');
  if (!el) return;
  // Round to 2 decimal places to avoid floating point drift
  const total   = Math.round(state.balance * 100) / 100;
  const intPart = Math.floor(total);
  const decPart = Math.round((total - intPart) * 100);
  el.textContent = intPart.toLocaleString('uk-UA');
  if (cents) cents.textContent = '.' + String(decPart).padStart(2, '0');
}

/* ─── EXCHANGE ─── */
const exchangeRates = { UAH:1, USD:41.52, EUR:44.85, GBP:52.55, PLN:10.45 };

function logout() {
  state.isLoggedIn = false;
  showPage('main');
}

function swapCurrencies() {
  const from = document.getElementById('fromCurrency');
  const to   = document.getElementById('toCurrency');
  if (!from || !to) return;
  const tmp = from.value;
  from.value = to.value;
  to.value   = tmp;
  calcExchange();
}

function calcExchange() {
  const from = document.getElementById('fromCurrency')?.value || 'UAH';
  const to   = document.getElementById('toCurrency')?.value   || 'USD';
  const amt  = parseFloat(document.getElementById('fromAmount')?.value) || 0;
  const res  = (amt * exchangeRates[from]) / exchangeRates[to];
  const el   = document.getElementById('toAmount');
  if (el) el.value = res > 0 ? res.toFixed(4) : '';
}

document.addEventListener('change', e => {
  if (e.target.id === 'fromCurrency' || e.target.id === 'toCurrency') calcExchange();
});

function doExchange() {
  const from = document.getElementById('fromCurrency')?.value;
  const to   = document.getElementById('toCurrency')?.value;
  const amt  = parseFloat(document.getElementById('fromAmount')?.value) || 0;
  const res  = parseFloat(document.getElementById('toAmount')?.value) || 0;
  if (!amt || amt <= 0) { showToast('Введіть суму обміну', 'error'); return; }
  if (from === 'UAH' && amt > state.balance) { showToast('Недостатньо коштів', 'error'); return; }
  const sym = { UAH:'₴', USD:'$', EUR:'€', GBP:'£', PLN:'zł' };
  showToast('💱 Обмінено ' + sym[from] + amt.toLocaleString('uk-UA') + ' → ' + sym[to] + res.toFixed(2), 'success');
  if (from === 'UAH') { state.balance -= amt; updateBalanceDisplay(); }
  const fa = document.getElementById('fromAmount');
  const ta = document.getElementById('toAmount');
  if (fa) fa.value = '';
  if (ta) ta.value = '';
}

/* ─── DEPOSITS ─── */
function openDeposit(name, rate) {
  showToast('📈 Депозит «' + name + '» (' + rate + '% річних) успішно відкрито!', 'success');
}

/* ─── SHOP TABS ─── */
function shopTab(btn, id) {
  document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.shop-tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const p = document.getElementById(id);
  if (p) p.classList.add('active');
}

/* ─── СИЛЮ-БАЛИ SHOP ─── */
function convertPoints() {
  if (state.points < 100) { showToast('Мінімум для конвертації — 100 балів', 'error'); return; }
  // Convert: 100 points = ₴1.00  (i.e. 1 point = ₴0.01)
  const kopecks = state.points;           // 1 point = 1 kopeck
  const hrnFull = Math.floor(kopecks / 100);
  const hrnKop  = kopecks % 100;
  const hrnFloat = kopecks / 100;
  state.balance = Math.round((state.balance + hrnFloat) * 100) / 100;

  const hrnStr = hrnFull + (hrnKop > 0 ? '.' + String(hrnKop).padStart(2,'0') : '.00');
  state.pointsHistory.unshift({
    icon:'💰', name:'Конвертація в гривні',
    date: new Date().toLocaleDateString('uk-UA',{day:'2-digit',month:'short'}),
    pts: -state.points
  });
  state.points = 0;
  updateBalanceDisplay();
  updatePointsDisplay();
  renderPointsHistory();
  showToast('✅ ₴' + hrnStr + ' зараховано на ваш рахунок!', 'success');
}

function buyTheme(name, cost, type, skin) {
  if (state.points < cost) {
    showToast('Недостатньо балів. Потрібно ще ' + (cost - state.points).toLocaleString('uk-UA') + ' балів', 'error');
    return;
  }
  state.points -= cost;
  state.pointsHistory.unshift({
    icon:'🎨', name:'Куплено: ' + name,
    date: new Date().toLocaleDateString('uk-UA',{day:'2-digit',month:'short'}),
    pts: -cost
  });

  // Mark shop item as purchased
  const siEl = document.getElementById('si-' + name);
  if (siEl) {
    siEl.classList.add('purchased');
    const btn = siEl.querySelector('.btn-shop');
    if (btn) { btn.textContent = '✓ Куплено'; btn.disabled = true; }
  }

  if (type === 'card' && skin) {
    state.purchasedCardSkins.push(skin);
    // Unlock card skin in overview (only visible when in cabinet)
    const skinBtn = document.querySelector('.cskin-btn[data-skin="' + skin + '"]');
    if (skinBtn) skinBtn.style.display = '';
  }

  if (type === 'theme') {
    state.purchasedThemes.push(name);
    refreshSpecialThemesList();
  }

  updatePointsDisplay();
  renderPointsHistory();
  showToast('🎨 «' + name + '» успішно придбано!', 'success');
}

/* ─── SPECIAL THEMES LIST (settings) ─── */
function toggleSpecialThemes() {
  const btn  = document.getElementById('specialThemesBtn');
  const list = document.getElementById('specialThemesList');
  if (!btn || !list) return;
  const isOpen = list.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
}

function refreshSpecialThemesList() {
  const list  = document.getElementById('specialThemesList');
  const noMsg = document.getElementById('noThemesMsg');
  if (!list) return;

  // Remove old dynamic items (keep noThemesMsg)
  list.querySelectorAll('.st-theme-item').forEach(el => el.remove());

  // Always show Стандартна
  const allToShow = ['Стандартна'].concat(state.purchasedThemes);

  if (noMsg) noMsg.style.display = state.purchasedThemes.length === 0 ? '' : 'none';

  allToShow.forEach(name => {
    const meta = SPECIAL_THEMES[name];
    if (!meta) return;
    const isActive = state.specialTheme === name || (name === 'Стандартна' && !state.specialTheme);
    const item = document.createElement('div');
    item.className = 'st-theme-item' + (isActive ? ' active-theme' : '');
    item.dataset.themeName = name;
    item.onclick = function() { applySpecialTheme(name); };
    item.innerHTML =
      '<div class="st-preview" style="background:' + meta.gradient + '"></div>' +
      '<span class="st-name">' + meta.icon + ' ' + name + '</span>' +
      '<span class="st-check">✓</span>';
    list.appendChild(item);
  });
}

/* ─── TOAST ─── */
let toastTimer = null;
function showToast(msg, type) {
  if (!type) type = 'info';
  const el = document.getElementById('toast');
  if (!el) return;
  if (toastTimer) clearTimeout(toastTimer);
  el.textContent = msg;
  el.className   = 'toast ' + type + ' show';
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

/* ─── LANGUAGE / TRANSLATIONS ─── */
state.lang = localStorage.getItem('seely-lang') || 'uk';

const LANG = {
  uk: {
    // Nav
    navAbout:'Про нас', navCards:'Картки', navServices:'Послуги',
    navCashback:'Силю-бали', navContact:'Контакти',
    navOpen:'Відкрити рахунок', navCabinet:'Мій кабінет',
    // Hero
    heroLabel:'Новий стандарт банкінгу',
    heroH1a:'Банк, що', heroH1b:'розуміє', heroH1c:'тебе',
    heroSub:'Seely Bank — сучасний цифровий банк з вигідними умовами, захистом та кешбеком у силю-балах за кожну гривню.',
    heroBtn1:'Дізнатися більше', heroBtn2:'Відкрити рахунок',
    // About
    aboutLabel:'Наша історія',
    aboutH:'Банк, що народився у серці Слобожанщини',
    aboutP1:'Seely Bank було засновано у 2015 році в Харкові групою українських підприємців та фінансистів з єдиною метою — створити банк, який справді розуміє своїх клієнтів.',
    aboutP2:'Назва «Seely» походить від однойменного літературного твору, написаного двома загадковими авторами. У ньому герої безкорисливо підтримують одне одного у найважчі моменти — і саме цю ідею ми взяли за серце нашого банку: бути поруч з кожним клієнтом, коли це справді важливо.',
    aboutP3:'Сьогодні ми є одним із найбільших цифрових банків країни, обслуговуємо понад 2.4 мільйони клієнтів і продовжуємо зростати.',
    // Cards
    cardsLabel:'Наші картки', cardsH:'Оберіть свою картку',
    cardGetBtn:'Отримати картку',
    // Cashback section
    cbLabel:'Програма лояльності',
    cbH:'Силю-бали —', cbHspan:'ваша нагорода',
    cbP:'Отримуйте силю-бали за кожну гривню, витрачену карткою Seely. Це наш спосіб подякувати вам за довіру.',
    cbF1title:'1 силю-бал = ₴0.01',
    cbF1p:'Конвертуйте бали у реальні гривні та витрачайте їх на будь-що',
    cbF2title:'Ексклюзивні теми',
    cbF2p:'Купуйте унікальні дизайни для вашого кабінету та картки за бали',
    cbF3title:'Сюрпризи від партнерів',
    cbF3p:'Знижки, подарунки та спеціальні пропозиції від наших партнерів',
    cbBtn:'Почати збирати бали',
    // Contact
    contactLabel:'Зв\'язок', contactH:'Ми завжди поруч',
    // Register
    regTitle:'Відкрити рахунок',
    regStep1:'Особисті дані', regStep2:'Адреса', regStep3:'Картка', regStep4:'Пароль',
    regFn:"Ім'я", regLn:'Прізвище', regPhone:'Номер телефону', regEmail:'Email', regBirth:'Дата народження',
    regAddr:'Адреса проживання', regCity:'Місто', regIpn:'ІПН',
    regCardLabel:'Оберіть картку',
    regPass:'Пароль', regPass2:'Підтвердіть пароль',
    regTerms:'Погоджуюся з умовами використання',
    regBtn:'Відкрити рахунок',
    regNext:'Далі →', regBack:'← Назад',
    // Cabinet tabs
    tabOv:'Огляд', tabTr:'Переказ', tabEx:'Валюта',
    tabDep:'Депозити', tabSb:'Силю-бали', tabSet:'Налашт.',
    cabLogout:'Вийти',
    // Overview
    cabBal:'Загальний баланс',
    cabSend:'Надіслати', cabTopup:'Поповнити', cabCur:'Валюта', cabDepQ:'Депозит',
    cabTxTitle:'Останні операції', cabTxMore:'Всі операції →',
    cabPtsLabel:'силю-балів',
    cabUSD:'USD рахунок', cabEUR:'EUR рахунок', cabDep2:'Депозит', cabCb:'Кешбек цього місяця',
    cabEditCard:'Оберіть дизайн картки',
    // Transfer
    trTitle:'Переказ коштів',
    trByPhone:'За номером телефону', trByCard:'За номером картки', trByIban:'За IBAN',
    trPhone:'Номер телефону отримувача', trCard:'Номер картки', trIban:'IBAN',
    trAmt:'Сума переказу (₴)', trComment:"Коментар (необов'язково)", trCommentPh:'За що переказ?',
    trFee:'Комісія:', trWillSend:'Ви надішлете:',
    trBtn:'Надіслати гроші',
    // Exchange
    exTitle:'Обмін валют',
    exSell:'Продати', exGet:'Отримати', exBtn:'Обміняти',
    // Deposits
    depTitle:'Депозити', depOpenBtn:'Відкрити',
    // Silyubaly
    sbTitle:'Силю-бали', sbYourPts:'Ваші бали',
    sbConvBtn:'Конвертувати в ₴',
    sbTab1:'🎨 Теми кабінету', sbTab2:'💳 Дизайни картки', sbTab3:'📋 Історія балів',
    sbBuyBtn:'Придбати', sbBoughtBtn:'✓ Куплено',
    sbPartnersH:'🤝 Партнерська програма',
    sbPartnersP:'Купуйте у партнерів Seely та отримуйте втричі більше силю-балів, а також ексклюзивні знижки.',
    // Settings
    setProfile:'Профіль', setFn:"Ім'я", setLn:'Прізвище', setEmail:'Email',
    setSave:'Зберегти',
    setSec:'Безпека', setOldPw:'Поточний пароль', setNewPw:'Новий пароль', setConfPw:'Підтвердіть новий пароль',
    setChangePwBtn:'Змінити пароль',
    setApp:'Зовнішній вигляд',
    setThemeDark:'Темна тема', setThemeLight:'Світла тема',
    setSpecial:'✨ Особливі теми',
    setNoThemes:'Придбайте особливі теми у розділі «Силю-бали», щоб побачити їх тут!',
    setLang:'Мова',
  },
  en: {
    navAbout:'About', navCards:'Cards', navServices:'Services',
    navCashback:'Seely Points', navContact:'Contact',
    navOpen:'Open Account', navCabinet:'My Cabinet',
    heroLabel:'A New Standard in Banking',
    heroH1a:'A bank that', heroH1b:'understands', heroH1c:'you',
    heroSub:'Seely Bank — a modern digital bank with great rates, security, and Seely Points cashback on every hryvnia.',
    heroBtn1:'Learn more', heroBtn2:'Open Account',
    aboutLabel:'Our Story',
    aboutH:'A Bank Born in the Heart of Slobozhanshchyna',
    aboutP1:'Seely Bank was founded in 2015 in Kharkiv by a group of Ukrainian entrepreneurs and financiers with a single mission — to create a bank that truly understands its customers.',
    aboutP2:'The name "Seely" comes from a literary work of the same name, written by two mysterious authors. In it, characters selflessly support each other in their hardest moments — and it is this spirit that we placed at the heart of our bank: to be there for every customer when it truly matters.',
    aboutP3:'Today we are one of the largest digital banks in the country, serving over 2.4 million customers and continuing to grow.',
    cardsLabel:'Our Cards', cardsH:'Choose Your Card',
    cardGetBtn:'Get Card',
    cbLabel:'Loyalty Programme',
    cbH:'Seely Points —', cbHspan:'your reward',
    cbP:'Earn Seely Points for every hryvnia spent with your Seely card. Our way of thanking you for your trust.',
    cbF1title:'1 Seely Point = ₴0.01',
    cbF1p:'Convert points into real hryvnias and spend them on anything',
    cbF2title:'Exclusive Themes',
    cbF2p:'Buy unique designs for your cabinet and card with points',
    cbF3title:'Partner Surprises',
    cbF3p:'Discounts, gifts, and special offers from our partners',
    cbBtn:'Start Collecting Points',
    contactLabel:'Contact', contactH:'We\'re Always Here',
    regTitle:'Open Account',
    regStep1:'Personal Info', regStep2:'Address', regStep3:'Card', regStep4:'Password',
    regFn:'First Name', regLn:'Last Name', regPhone:'Phone Number', regEmail:'Email', regBirth:'Date of Birth',
    regAddr:'Home Address', regCity:'City', regIpn:'Tax ID',
    regCardLabel:'Choose Your Card',
    regPass:'Password', regPass2:'Confirm Password',
    regTerms:'I agree to the Terms of Use',
    regBtn:'Open Account',
    regNext:'Next →', regBack:'← Back',
    tabOv:'Overview', tabTr:'Transfer', tabEx:'Exchange',
    tabDep:'Deposits', tabSb:'Seely Points', tabSet:'Settings',
    cabLogout:'Log Out',
    cabBal:'Total Balance',
    cabSend:'Send', cabTopup:'Top Up', cabCur:'Exchange', cabDepQ:'Deposit',
    cabTxTitle:'Recent Transactions', cabTxMore:'All Transactions →',
    cabPtsLabel:'points',
    cabUSD:'USD Account', cabEUR:'EUR Account', cabDep2:'Deposit', cabCb:'This Month\'s Cashback',
    cabEditCard:'Choose Card Design',
    trTitle:'Money Transfer',
    trByPhone:'By Phone', trByCard:'By Card Number', trByIban:'By IBAN',
    trPhone:'Recipient\'s Phone', trCard:'Card Number', trIban:'IBAN',
    trAmt:'Amount (₴)', trComment:'Comment (optional)', trCommentPh:'What for?',
    trFee:'Fee:', trWillSend:'You will send:',
    trBtn:'Send Money',
    exTitle:'Currency Exchange',
    exSell:'Sell', exGet:'Receive', exBtn:'Exchange',
    depTitle:'Deposits', depOpenBtn:'Open',
    sbTitle:'Seely Points', sbYourPts:'Your Points',
    sbConvBtn:'Convert to ₴',
    sbTab1:'🎨 Cabinet Themes', sbTab2:'💳 Card Designs', sbTab3:'📋 Points History',
    sbBuyBtn:'Purchase', sbBoughtBtn:'✓ Purchased',
    sbPartnersH:'🤝 Partner Programme',
    sbPartnersP:'Shop with Seely partners and earn triple Seely Points, plus exclusive partner discounts.',
    setProfile:'Profile', setFn:'First Name', setLn:'Last Name', setEmail:'Email',
    setSave:'Save',
    setSec:'Security', setOldPw:'Current Password', setNewPw:'New Password', setConfPw:'Confirm New Password',
    setChangePwBtn:'Change Password',
    setApp:'Appearance',
    setThemeDark:'Dark Theme', setThemeLight:'Light Theme',
    setSpecial:'✨ Special Themes',
    setNoThemes:'Purchase special themes in the Seely Points section to see them here!',
    setLang:'Language',
  }
};

function t(key) { return (LANG[state.lang] || LANG.uk)[key] || key; }

function setLanguage(lang) {
  state.lang = lang;
  localStorage.setItem('seely-lang', lang);
  applyTranslations();
}

function applyTranslations() {
  const s = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = t(key); };
  const p = (id, key) => { const el = document.getElementById(id); if (el) el.placeholder = t(key); };
  const qs = (sel, key) => { const el = document.querySelector(sel); if (el) el.textContent = t(key); };
  const qAll = (sel, vals) => { const els = document.querySelectorAll(sel); els.forEach((el,i) => { if (vals[i]) el.textContent = vals[i]; }); };

  // Nav links
  const navKeys = ['navAbout','navCards','navServices','navCashback','navContact'];
  document.querySelectorAll('#mainNavLinks a').forEach((a, i) => { if (navKeys[i]) a.textContent = t(navKeys[i]); });
  const nb = document.getElementById('navMainBtn');
  if (nb) nb.textContent = state.isLoggedIn ? t('navCabinet') : t('navOpen');

  // Hero
  s('heroLabel', 'heroLabel');
  qs('#heroTitle .word1', 'heroH1a');
  qs('#heroTitle .word2', 'heroH1b');
  qs('#heroTitle .word3', 'heroH1c');
  s('heroSub', 'heroSub');
  qs('#heroBtn1', 'heroBtn1');
  qs('#heroBtn2', 'heroBtn2');

  // About
  s('aboutLabel', 'aboutLabel');
  s('aboutH', 'aboutH');
  s('aboutP1', 'aboutP1');
  s('aboutP2', 'aboutP2');
  s('aboutP3', 'aboutP3');

  // Cards section
  s('cardsLabel', 'cardsLabel');
  s('cardsH', 'cardsH');
  document.querySelectorAll('.btn-card').forEach(btn => { btn.textContent = t('cardGetBtn'); });

  // Cashback / Seely Points section
  s('cbLabel', 'cbLabel');
  s('cbH', 'cbH');
  s('cbHspan', 'cbHspan');
  s('cbP', 'cbP');
  s('cbF1title', 'cbF1title'); s('cbF1p', 'cbF1p');
  s('cbF2title', 'cbF2title'); s('cbF2p', 'cbF2p');
  s('cbF3title', 'cbF3title'); s('cbF3p', 'cbF3p');
  s('cbBtn', 'cbBtn');

  // Contact
  s('contactLabel', 'contactLabel'); s('contactH', 'contactH');

  // Register
  s('regTitle', 'regTitle');
  ['regStep1','regStep2','regStep3','regStep4'].forEach(k => s(k, k));
  p('regFnInput','regFn'); p('regLnInput','regLn'); p('regPhoneInput','regPhone');
  p('regEmailInput','regEmail');
  s('regFnLabel','regFn'); s('regLnLabel','regLn'); s('regPhoneLabel','regPhone');
  s('regEmailLabel','regEmail'); s('regBirthLabel','regBirth');
  s('regAddrLabel','regAddr'); s('regCityLabel','regCity'); s('regIpnLabel','regIpn');
  s('regCardLabel','regCardLabel');
  s('regPassLabel','regPass'); s('regPass2Label','regPass2');
  s('regTermsLabel','regTerms');
  s('regBtn','regBtn');
  s('regNextBtn1','regNext'); s('regNextBtn2','regNext'); s('regNextBtn3','regNext');
  s('regBackBtn2','regBack'); s('regBackBtn3','regBack'); s('regBackBtn4','regBack');

  // Cabinet tabs
  const tabKeys = ['tabOv','tabTr','tabEx','tabDep','tabSb','tabSet'];
  document.querySelectorAll('.cab-tab').forEach((tab, i) => {
    if (!tabKeys[i]) return;
    const icon = tab.querySelector('span');
    const ic = icon ? icon.outerHTML : '';
    tab.innerHTML = ic + ' ' + t(tabKeys[i]);
  });
  qs('.btn-logout', 'cabLogout');

  // Overview
  s('ovBalLabel','cabBal');
  s('cabTxTitle','cabTxTitle');
  s('cabTxMore','cabTxMore');
  s('cabUSDLabel','cabUSD'); s('cabEURLabel','cabEUR');
  s('cabDepLabel','cabDep2'); s('cabCbLabel','cabCb');
  s('cabPtsLabel','cabPtsLabel');
  s('cardEditLabel','cabEditCard');
  const qabtns = document.querySelectorAll('.qa-btn');
  const qaKeys = ['cabSend','cabTopup','cabCur','cabDepQ'];
  qabtns.forEach((btn, i) => {
    if (!qaKeys[i]) return;
    const icon = btn.querySelector('span');
    const ic = icon ? icon.outerHTML : '';
    btn.innerHTML = ic + t(qaKeys[i]);
  });

  // Transfer
  s('trTitle','trTitle');
  s('trTabPhone','trByPhone'); s('trTabCard','trByCard'); s('trTabIban','trByIban');
  s('trPhoneLabel','trPhone'); s('trCardLabel','trCard'); s('trIbanLabel','trIban');
  s('trAmtLabel','trAmt'); p('transferAmount','trAmt');
  s('trCommentLabel','trComment'); p('trCommentInput','trCommentPh');
  s('trFeeLabel','trFee'); s('trWillSendLabel','trWillSend');
  s('trBtn','trBtn');

  // Exchange
  s('exTitle','exTitle');
  s('exSellLabel','exSell'); s('exGetLabel','exGet');
  s('exBtn','exBtn');

  // Deposits
  s('depTitle','depTitle');
  document.querySelectorAll('.dep-open-btn').forEach(b => { b.textContent = t('depOpenBtn'); });

  // Silyubaly
  s('sbTitle','sbTitle'); s('sbYourPts','sbYourPts');
  s('sbConvBtn','sbConvBtn');
  const stabs = document.querySelectorAll('.shop-tab');
  [['sbTab1'],['sbTab2'],['sbTab3']].forEach(([k],i) => { if (stabs[i]) stabs[i].textContent = t(k); });
  document.querySelectorAll('.btn-shop:not(:disabled)').forEach(b => { b.textContent = t('sbBuyBtn'); });
  s('sbPartnersH','sbPartnersH'); s('sbPartnersP','sbPartnersP');

  // Settings
  s('setProfileTitle','setProfile');
  s('setFnLabel','setFn'); s('setLnLabel','setLn'); s('setEmailLabel','setEmail');
  s('setSaveBtn','setSave');
  s('setSecTitle','setSec');
  s('setOldPwLabel','setOldPw'); s('setNewPwLabel','setNewPw'); s('setConfPwLabel','setConfPw');
  s('setChangePwBtn','setChangePwBtn');
  s('setAppTitle','setApp');
  const tl = document.getElementById('themeSettingsLabel');
  if (tl) tl.textContent = state.theme === 'dark' ? t('setThemeDark') : t('setThemeLight');
  s('specialThemesBtn','setSpecial');
  s('noThemesMsg','setNoThemes');
  s('setLangLabel','setLang');

  // Update date format
  const cabDate = document.getElementById('cabDate');
  if (cabDate) {
    const now = new Date();
    cabDate.textContent = now.toLocaleDateString(state.lang === 'en' ? 'en-GB' : 'uk-UA', {
      weekday:'long', year:'numeric', month:'long', day:'numeric'
    });
  }

  // Points display suffix
  updatePointsDisplay();
}
