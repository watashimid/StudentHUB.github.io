'use strict';

/* ---------- 1. CÂU ĐỘNG VIÊN THEO THỜI GIAN TRONG NGÀY ---------- */
const USER_NAME_KEY = 'unispace_user_name';
const COMMUNITY_QUOTES_KEY = 'unispace_community_quotes';
let communityQuotes = [];

const QUOTES = {
  morning:   ['Buổi sáng tràn đầy năng lượng — hôm nay bạn định chinh phục những gì?', 'Một ngày mới, một cơ hội mới. Cố lên nhé!', 'Bắt đầu ngày mới bằng một ly cà phê và một kế hoạch thật đẹp.'],
  afternoon: ['Buổi chiều là lúc nước rút — một chút tập trung, một chút nghỉ ngơi!', 'Đừng quên nghỉ giải lao giữa các cuộc họp nhé.', 'Chiều nay học gì? Kiểm tra lịch trình của bạn nào.'],
  evening:   ['Buổi tối yên tĩnh — thời gian tuyệt vời để ôn bài và tổng kết ngày.', 'Hôm nay bạn đã làm rất tốt rồi. Nghỉ ngơi một chút nhé!', 'Tối nay ôn nhẹ nhàng thôi, đừng thức khuya quá nha.'],
  night:     ['Khuya rồi đó — nghỉ sớm để mai làm việc hiệu quả nhé!', 'Deadline đang đến gần, cố lên nhé! Nhưng đừng quên sức khỏe.']
};

const QUOTES_EN = {
  morning:   ['A fresh morning is full of possibilities. What will you accomplish today?', 'A new day, a new opportunity. You’ve got this!', 'Start the day with a coffee and a thoughtful plan.'],
  afternoon: ['The afternoon is a great time to make steady progress.', 'Remember to take a break between classes.', 'What are you studying this afternoon? Check your schedule.'],
  evening:   ['A quiet evening is a lovely time to review and reflect.', 'You did great today. Take some time to rest!', 'Take it easy tonight, and try not to stay up too late.'],
  night:     ['It’s late—get some sleep so you can start fresh tomorrow.', 'Deadlines are coming up. Keep going, and take care of yourself.']
};

function getGreeting(name, language) {
  const h = new Date().getHours();
  const period = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'afternoon' : h >= 18 && h < 22 ? 'evening' : 'night';
  const greetings = language === 'en'
    ? { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', night: 'Good night' }
    : { morning: 'Chào buổi sáng', afternoon: 'Chào buổi chiều', evening: 'Chào buổi tối', night: 'Chúc ngủ ngon' };
  const emoji = { morning: '☀️', afternoon: '', evening: '', night: '' };
  return { text: greetings[period] + ', ' + name + '! ' + emoji[period], key: period };
}

/* ---------- 2. RENDER WELCOME ---------- */
function renderWelcome() {
  const language = safeStorageGet('unispace_language', 'vi') === 'en' ? 'en' : 'vi';
  const name = safeStorageGet(USER_NAME_KEY, '') || 'Khách';
  const g = getGreeting(name, language);
  document.getElementById('welcomeGreeting').textContent = g.text;
  const now = new Date();
  const dateText = language === 'en'
    ? now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })
    : weekdayVi(todayStr()) + ' • ' + now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeText = now.toLocaleTimeString(language === 'en' ? 'en-US' : 'vi-VN', {
    hour: '2-digit', minute: '2-digit', hour12: language === 'en'
  });
  document.getElementById('welcomeDate').textContent = dateText + ' • ' + timeText;
  const quotes = (language === 'en' ? QUOTES_EN : QUOTES)[g.key];
  const submittedQuotes = communityQuotes.filter(quote => quote.language === language);
  const selectedQuote = submittedQuotes.length
    ? submittedQuotes[submittedQuotes.length - 1].text
    : quotes[now.getDate() % quotes.length];
  document.getElementById('welcomeQuote').textContent = selectedQuote;

  const today = todayStr();
  const todayEvents = UniDB.getEvents().filter(e => e.date === today);
  const openTasks = UniDB.getTasks().filter(t => !t.done);
  document.getElementById('chipClasses').textContent = todayEvents.length;
  document.getElementById('chipTasks').textContent = openTasks.length;
  const isStudent = typeof getRole === 'function' && getRole() === 'student';
  document.getElementById('chipClassesLabel').textContent = language === 'en'
    ? (isStudent
      ? (todayEvents.length === 1 ? 'class today' : 'classes today')
      : (todayEvents.length === 1 ? 'meeting today' : 'meetings today'))
    : (isStudent ? 'buổi học hôm nay' : 'cuộc hẹn hôm nay');
  document.getElementById('chipTasksLabel').textContent = language === 'en'
    ? (openTasks.length === 1 ? 'task to do' : 'tasks to do')
    : 'việc cần làm';
  document.getElementById('chipBalance').textContent = fmtMoney(getBalance());
  renderWelcomeSchedule(UniDB.getEvents(), now, today, language);
}

function parseClockMinutes(hhmm) {
  const parts = String(hhmm || '').split(':');
  if (parts.length < 2) return null;
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

function formatDurationLabel(diffMin, language, mode) {
  const mins = Math.max(1, Math.round(diffMin));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (language === 'en') {
    const span = hours > 0 ? (rem > 0 ? (hours + 'h ' + rem + 'm') : (hours + 'h')) : (mins + 'm');
    return mode === 'left' ? (span + ' left') : ('In ' + span);
  }
  const span = hours > 0 ? (rem > 0 ? (hours + 'g ' + rem + 'p') : (hours + ' giờ')) : (mins + ' phút');
  return mode === 'left' ? ('Còn ' + span) : ('Sau ' + span);
}

function formatEventDayTag(dateStr, today, tomorrow, language) {
  if (dateStr === today) return language === 'en' ? 'Today' : 'Hôm nay';
  if (dateStr === tomorrow) return language === 'en' ? 'Tomorrow' : 'Ngày mai';
  return fmtDateVi(dateStr);
}

function formatEventTimeSpan(ev, language) {
  if (ev.allDay) return language === 'en' ? 'All day' : 'Cả ngày';
  if (ev.start && ev.end) return ev.start + ' – ' + ev.end;
  return ev.start || (language === 'en' ? 'All day' : 'Cả ngày');
}

function renderWelcomeSchedule(allEvents, now, today, language) {
  const box = document.getElementById('welcomeSchedule');
  if (!box) return;

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const tomorrow = addDaysStr(today, 1);

  const sorted = (allEvents || [])
    .filter(ev => ev && ev.date && ev.date >= today)
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      const aTime = a.allDay ? '00:00' : (a.start || '00:00');
      const bTime = b.allDay ? '00:00' : (b.start || '00:00');
      return aTime.localeCompare(bTime);
    });

  let currentEvent = null;
  const upcoming = [];

  for (const ev of sorted) {
    if (ev.date === today) {
      if (ev.allDay) {
        if (!currentEvent) currentEvent = ev;
        else upcoming.push(ev);
        continue;
      }
      const startMin = parseClockMinutes(ev.start);
      const rawEndMin = parseClockMinutes(ev.end);
      const endMin = rawEndMin !== null && startMin !== null && rawEndMin > startMin
        ? rawEndMin
        : (startMin !== null ? startMin + 60 : null);

      if (startMin !== null && startMin <= nowMin && (endMin === null || nowMin < endMin)) {
        if (!currentEvent || currentEvent.allDay) {
          if (currentEvent && currentEvent.allDay) upcoming.unshift(currentEvent);
          currentEvent = ev;
        } else {
          upcoming.push(ev);
        }
      } else if (startMin === null || startMin > nowMin) {
        upcoming.push(ev);
      }
    } else {
      upcoming.push(ev);
    }
  }

  const clockIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  const pinIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';

  const primary = currentEvent || upcoming[0] || null;
  const secondary = currentEvent ? (upcoming[0] || null) : (upcoming[1] || null);

  if (!primary) {
    box.innerHTML =
      '<div class="ws-head">' +
        '<span class="ws-status">' + (language === 'en' ? 'Schedule' : 'Lịch trình') + '</span>' +
      '</div>' +
      '<div class="ws-empty">' +
        '<p>' + (language === 'en' ? 'No ongoing or upcoming events right now.' : 'Hiện chưa có lịch trình đang diễn ra hoặc sắp tới.') + '</p>' +
        '<div class="ws-empty-actions">' +
          '<button type="button" class="btn btn-sm btn-ghost" data-empty-qa="schedule">' + (language === 'en' ? '+ Add event' : '+ Thêm lịch') + '</button>' +
          '<a class="btn btn-sm btn-ghost" href="schedule.html#calTitle">' + (language === 'en' ? 'Open schedule →' : 'Mở lịch trình →') + '</a>' +
        '</div>' +
      '</div>';
    return;
  }

  const isLive = Boolean(currentEvent);
  const statusLabel = isLive
    ? (language === 'en' ? 'Happening now' : 'Đang diễn ra')
    : (language === 'en' ? 'Up next' : 'Lịch trình kế tiếp');

  let relText = '';
  if (isLive) {
    if (primary.allDay) {
      relText = language === 'en' ? 'All day' : 'Cả ngày';
    } else {
      const startMin = parseClockMinutes(primary.start);
      const rawEndMin = parseClockMinutes(primary.end);
      const endMin = rawEndMin !== null && startMin !== null && rawEndMin > startMin ? rawEndMin : (startMin !== null ? startMin + 60 : null);
      relText = endMin !== null ? formatDurationLabel(endMin - nowMin, language, 'left') : (language === 'en' ? 'Today' : 'Hôm nay');
    }
  } else if (primary.date === today && !primary.allDay) {
    const startMin = parseClockMinutes(primary.start);
    relText = startMin !== null && startMin > nowMin
      ? formatDurationLabel(startMin - nowMin, language, 'in')
      : formatEventDayTag(primary.date, today, tomorrow, language);
  } else {
    relText = formatEventDayTag(primary.date, today, tomorrow, language);
  }

  const primaryDayPrefix = primary.date === today ? '' : (formatEventDayTag(primary.date, today, tomorrow, language) + ' • ');
  const primaryTime = primaryDayPrefix + formatEventTimeSpan(primary, language);
  const accentColor = safeColor(primary.color, 'var(--primary)');

  let secondaryHtml = '';
  if (secondary) {
    const secLabel = isLive
      ? (language === 'en' ? 'Next:' : 'Kế tiếp:')
      : (language === 'en' ? 'After that:' : 'Sau đó:');
    const secWhen = (secondary.date === today ? '' : (formatEventDayTag(secondary.date, today, tomorrow, language) + ' ')) +
      (secondary.allDay ? (language === 'en' ? 'All day' : 'Cả ngày') : (secondary.start || ''));
    secondaryHtml =
      '<a class="ws-secondary" href="schedule.html#calTitle">' +
        '<b>' + secLabel + '</b>' +
        '<span>' + escapeHtml(secWhen.trim()) + '</span>' +
        '<span aria-hidden="true">•</span>' +
        '<span class="ws-secondary-title">' + escapeHtml(secondary.title || '') + '</span>' +
      '</a>';
  }

  box.innerHTML =
    '<div class="ws-head">' +
      '<span class="ws-status' + (isLive ? ' is-live' : '') + '">' +
        (isLive ? '<span class="ws-live-dot" aria-hidden="true"></span>' : '') +
        statusLabel +
      '</span>' +
      '<span class="ws-rel">' + escapeHtml(relText) + '</span>' +
    '</div>' +
    '<a class="ws-primary" href="schedule.html#calTitle" style="border-left-color:' + accentColor + '">' +
      '<div class="ws-title">' + escapeHtml(primary.title || '') + '</div>' +
      '<div class="ws-meta">' +
        '<span class="ws-meta-item">' + clockIcon + '<span>' + escapeHtml(primaryTime) + '</span></span>' +
        (primary.location ? '<span class="ws-meta-item">' + pinIcon + '<span>' + escapeHtml(primary.location) + '</span></span>' : '') +
      '</div>' +
    '</a>' +
    secondaryHtml;
}

function initCommunityQuotes() {
  try {
    const storedQuotes = localStorage.getItem(COMMUNITY_QUOTES_KEY);
    communityQuotes = storedQuotes ? JSON.parse(storedQuotes) : [];
    if (!Array.isArray(communityQuotes) || communityQuotes.some(quote =>
      !quote || typeof quote.text !== 'string' || (quote.language !== 'vi' && quote.language !== 'en')
    )) {
      throw new Error('Invalid saved community quote data.');
    }
  } catch (error) {
    console.error('Unable to load saved community quotes.', error);
    communityQuotes = [];
    toast(document.documentElement.lang === 'en'
      ? 'Saved quotes could not be loaded from this browser.'
      : 'Không thể tải câu nói đã lưu trong trình duyệt.', 'error');
  }

  const openButton = document.getElementById('openQuoteModal');
  const quoteInput = document.getElementById('quoteInput');
  const quoteError = document.getElementById('quoteError');
  const quoteForm = document.getElementById('quoteForm');
  openButton.addEventListener('click', () => {
    quoteForm.reset();
    quoteError.hidden = true;
    quoteError.textContent = '';
    showModal('quoteModal');
    quoteInput.focus();
  });
  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = quoteInput.value.trim();
    if (!text) {
      quoteError.textContent = document.documentElement.lang === 'en'
        ? 'Please enter a quote before submitting.'
        : 'Vui lòng nhập câu nói trước khi gửi.';
      quoteError.hidden = false;
      return;
    }

    const quote = { text: text, language: safeStorageGet('unispace_language', 'vi') === 'en' ? 'en' : 'vi' };
    const nextQuotes = communityQuotes.concat(quote);
    try {
      localStorage.setItem(COMMUNITY_QUOTES_KEY, JSON.stringify(nextQuotes));
    } catch (error) {
      console.error('Unable to save community quote.', error);
      quoteError.textContent = document.documentElement.lang === 'en'
        ? 'Could not save your quote in this browser. Check the browser storage settings and try again.'
        : 'Không thể lưu câu nói trong trình duyệt. Hãy kiểm tra bộ nhớ trình duyệt rồi thử lại.';
      quoteError.hidden = false;
      return;
    }

    communityQuotes = nextQuotes;
    hideModal('quoteModal');
    renderWelcome();
    toast(document.documentElement.lang === 'en' ? 'Your quote was added!' : 'Đã thêm câu nói của bạn!');
  });
}

function updateAccountDisplay(name) {
  if (typeof window.syncNavbarAccount === 'function') {
    window.syncNavbarAccount(name);
    return;
  }
  const accountName = document.getElementById('accountName');
  const avatar = document.getElementById('avatarBtn');
  const normalizedName = String(name || '').trim() || 'Khách';
  const initials = normalizedName.split(/\s+/).filter(Boolean).slice(-2).map(part => part.charAt(0)).join('').toUpperCase();
  if (accountName) accountName.textContent = normalizedName;
  if (avatar) {
    avatar.textContent = initials || 'K';
    avatar.title = (document.documentElement.lang === 'en' ? 'Account: ' : 'Tài khoản: ') + normalizedName;
  }
}

function openLogin() {
  const overlay = document.getElementById('loginOverlay');
  const nameInput = document.getElementById('loginName');
  const error = document.getElementById('loginError');
  nameInput.value = safeStorageGet(USER_NAME_KEY, '');
  document.getElementById('loginForm').elements.role.value = getRole();
  error.hidden = true;
  error.textContent = '';
  overlay.classList.add('open');
  nameInput.focus();
}
window.openLogin = openLogin;

function initDemoLogin() {
  const savedName = safeStorageGet(USER_NAME_KEY, '');
  updateAccountDisplay(savedName || 'Khách');

  const overlay = document.getElementById('loginOverlay');
  const loginForm = document.getElementById('loginForm');
  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('loginName').value.trim();
    const error = document.getElementById('loginError');
    if (!name) {
      error.textContent = document.documentElement.lang === 'en'
        ? 'Enter your name to continue.'
        : 'Vui lòng nhập tên để tiếp tục.';
      error.hidden = false;
      return;
    }

    if (!safeStorageSet(USER_NAME_KEY, name)) {
      error.textContent = document.documentElement.lang === 'en'
        ? 'Could not save your name in this browser. Please check your browser storage settings.'
        : 'Không thể lưu tên trong trình duyệt. Vui lòng kiểm tra cài đặt lưu trữ.';
      error.hidden = false;
      return;
    }

    if (setRole(loginForm.elements.role.value)) { location.reload(); return; }
    updateAccountDisplay(name);
    overlay.classList.remove('open');
    renderWelcome();
  });

  // Cho phép đóng modal đăng nhập bằng Escape hoặc bấm nền ngoài khi đã có tên lưu sẵn
  overlay.addEventListener('click', event => {
    if (event.target === overlay && safeStorageGet(USER_NAME_KEY, '')) overlay.classList.remove('open');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && overlay.classList.contains('open') && safeStorageGet(USER_NAME_KEY, '')) {
      overlay.classList.remove('open');
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (!savedName || params.get('login') === '1') {
    openLogin();
    if (params.get('login') === '1') {
      params.delete('login');
      const nextQuery = params.toString();
      window.history.replaceState({}, '', window.location.pathname + (nextQuery ? '?' + nextQuery : ''));
    }
  }
}

/* ---------- 3. RENDER FINANCIAL OVERVIEW ---------- */
let finChart = null;

function renderFinancial() {
  const month = monthStrOf(todayStr());
  const stats = getMonthStats(month);
  const budget = getBudgetOverview(month);

  document.getElementById('finBalance').textContent = fmtMoney(getBalance());
  document.getElementById('finIncome').textContent = fmtMoney(stats.income);
  document.getElementById('finExpense').textContent = fmtMoney(stats.expense);
  document.getElementById('finBudget').textContent = budget.totalLimit ? fmtMoney(budget.remaining) : '—';

  // Thanh tiến trình ngân sách tháng này
  const budgetPct = budget.totalLimit ? Math.min(100, Math.round(budget.spent / budget.totalLimit * 100)) : 0;
  const budgetBar = document.getElementById('budgetProgressBar');
  budgetBar.style.width = budgetPct + '%';
  budgetBar.className = 'progress-bar' + (budgetPct >= 100 ? ' danger' : budgetPct >= 80 ? '' : ' success');
  document.getElementById('budgetProgressText').textContent = budget.totalLimit
    ? ('Đã dùng ' + fmtMoneyShort(budget.spent) + ' / ' + fmtMoneyShort(budget.totalLimit) + ' • ' + budgetPct + '%')
    : 'Chưa đặt ngân sách';

  // Danh mục chi tiêu nhiều nhất tháng này
  const byCat = {};
  UniDB.getTransactions().filter(t => t.type === 'expense' && monthStrOf(t.date) === month)
    .forEach(t => { byCat[t.categoryId] = (byCat[t.categoryId] || 0) + Number(t.amount); });
  const topEntry = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const topCat = topEntry ? findCategory(topEntry[0]) : null;
  document.getElementById('topCatLine').innerHTML = topEntry
    ? ('Chi tiêu nhiều nhất: <b>' + escapeHtml(topCat.icon || '') + ' <span data-i18n>' + escapeHtml(topCat.name) + '</span></b> — ' + fmtMoney(topEntry[1]))
    : 'Tháng này bạn chưa chi tiêu cho danh mục nào.';

  // Giao dịch gần đây (3 giao dịch mới nhất để giữ card gọn)
  const recent = UniDB.getTransactions()
    .slice().sort((a, b) => ((b.date || '') + (b.time || '')).localeCompare((a.date || '') + (a.time || '')))
    .slice(0, 3);
  const list = document.getElementById('recentTxList');
  if (!recent.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg></div><h4>Chưa có giao dịch nào</h4><p>Hãy thêm giao dịch đầu tiên của bạn!</p><button type="button" class="btn btn-sm btn-primary empty-cta" data-empty-qa="transaction">+ Thêm giao dịch</button></div>';
  } else {
    list.innerHTML = recent.map(t => {
      const cat = findCategory(t.categoryId);
      const sign = t.type === 'income' ? '+' : '−';
      const cls = t.type === 'income' ? 'text-income' : 'text-expense';
      return '<div class="tx-item">' +
        '<span class="tx-icon" style="background:' + safeColor(cat.color, '#8E8E93') + '22">' + escapeHtml(cat.icon || '') + '</span>' +
        '<div class="tx-info"><div class="tx-name">' + escapeHtml(t.name) + '</div>' +
        '<div class="tx-meta"><span data-i18n>' + escapeHtml(cat.name) + '</span> • ' + fmtDateVi(t.date) + '</div></div>' +
        '<span class="tx-amount ' + cls + '">' + sign + fmtMoney(t.amount) + '</span></div>';
    }).join('');
  }

  drawFinanceChart();
}

/** Vẽ biểu đồ thu/chi 7 ngày gần nhất (Chart.js, có fallback CSS) */
function drawFinanceChart() {
  const canvas = document.getElementById('finChart');
  if (!canvas) return;
  const labels = [], incomeData = [], expenseData = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDaysStr(todayStr(), -i);
    labels.push(fmtDateVi(d).slice(0, 5));
    const dayTx = UniDB.getTransactions().filter(t => t.date === d);
    incomeData.push(dayTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0));
    expenseData.push(dayTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0));
  }

  const wrap = canvas.parentElement;
  if (window.Chart) {
    const oldFallback = wrap && wrap.querySelector('.css-chart');
    if (oldFallback) oldFallback.remove();
    canvas.style.display = '';
    if (finChart) finChart.destroy();
    const cs = getComputedStyle(document.documentElement);
    finChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Thu', data: incomeData, backgroundColor: cs.getPropertyValue('--success').trim(), borderRadius: 6, barPercentage: .55 },
          { label: 'Chi', data: expenseData, backgroundColor: cs.getPropertyValue('--danger').trim(), borderRadius: 6, barPercentage: .55 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: cs.getPropertyValue('--text-soft').trim(), boxWidth: 12, font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: cs.getPropertyValue('--text-faint').trim(), font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: cs.getPropertyValue('--text-faint').trim(), font: { size: 10 }, callback: v => fmtMoneyShort(v) }, grid: { color: cs.getPropertyValue('--border').trim() } }
        }
      }
    });
  } else {
    // Fallback: vẽ cột bằng CSS khi không tải được Chart.js (giữ nguyên thẻ canvas để có thể vẽ lại)
    canvas.style.display = 'none';
    const max = Math.max(...incomeData, ...expenseData, 1);
    let fallback = wrap && wrap.querySelector('.css-chart');
    if (!fallback && wrap) {
      fallback = document.createElement('div');
      fallback.className = 'css-chart';
      wrap.appendChild(fallback);
    }
    if (fallback) {
      fallback.innerHTML = labels.map((l, i) =>
        '<div class="css-col"><div class="css-bars">' +
        '<span class="css-bar" style="height:' + Math.max(3, incomeData[i] / max * 100) + '%;background:var(--success)"></span>' +
        '<span class="css-bar" style="height:' + Math.max(3, expenseData[i] / max * 100) + '%;background:var(--danger)"></span>' +
        '</div><small>' + escapeHtml(l) + '</small></div>').join('');
    }
  }
}

/* ---------- 4. RENDER STUDY OVERVIEW ---------- */
function renderStudy() {
  const today = todayStr();
  const nowTime = new Date().toTimeString().slice(0, 5);

  // Cuộc hẹn tiếp theo (sự kiện hôm nay chưa kết thúc)
  const todayEvents = UniDB.getEvents()
    .filter(e => e.date === today && !e.allDay)
    .sort((a, b) => (a.start || '00:00').localeCompare(b.start || '00:00'));
  const next = todayEvents.find(e => (e.end || e.start || '') >= nowTime);
  const nextBox = document.getElementById('nextClassBox');
  if (next) {
    nextBox.innerHTML = '<div class="next-class">' +
      '<span class="nc-time">' + escapeHtml(next.start || '') + ' – ' + escapeHtml(next.end || '') + '</span>' +
      '<div><div class="nc-name">' + escapeHtml(next.title) + '</div>' +
      '<div class="nc-loc">' + escapeHtml(next.location || 'Chưa có địa điểm') + '</div></div></div>';
  } else if (todayEvents.length > 0) {
    nextBox.innerHTML = '<div class="empty-state" style="padding:14px"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div><h4>Đã xong toàn bộ lịch hôm nay</h4><p>Bạn đã hoàn thành ' + todayEvents.length + ' lịch trình hôm nay!</p></div>';
  } else {
    nextBox.innerHTML = '<div class="empty-state" style="padding:14px"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><h4>Hôm nay không có lịch họp</h4><p>Tận hưởng ngày nghỉ hoặc thêm lịch mới cho hôm nay nhé!</p><button type="button" class="btn btn-sm btn-ghost empty-cta" data-empty-qa="schedule">+ Thêm lịch trình</button></div>';
  }

  // Lịch hẹn hôm nay: hiển thị lịch đầy đủ hơn ngay trên Dashboard
  const todayClasses = UniDB.getEvents()
    .filter(e => e.date === today)
    .sort((a, b) => (a.allDay ? '00:00' : (a.start || '00:00')).localeCompare(b.allDay ? '00:00' : (b.start || '00:00')));
  const tcList = document.getElementById('todayClassesList');
  if (!todayClasses.length) {
    tcList.innerHTML = '<p class="text-soft" style="font-size:13.5px;padding:6px 0;">Hôm nay không có lịch họp. Nghỉ ngơi hoặc ôn bài nhẹ nhàng nhé!</p>';
  } else {
    tcList.innerHTML = todayClasses.slice(0, 4).map(e =>
      '<div class="today-class-item"><span class="tc-dot" style="background:' + safeColor(e.color, '#5F6FDB') + '"></span>' +
      '<span class="tc-time">' + (e.allDay ? 'Cả ngày' : escapeHtml(e.start || '') + ' – ' + escapeHtml(e.end || '')) + '</span>' +
      '<span class="tc-name">' + escapeHtml(e.title) + '</span>' +
      (e.location ? '<span class="tc-loc">' + escapeHtml(e.location) + '</span>' : '') + '</div>'
    ).join('');
  }

  // Việc chưa hoàn thành — có thể đánh dấu hoàn tất ngay trên Dashboard
  const openTasks = UniDB.getTasks().filter(t => !t.done)
    .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || '')).slice(0, 4);
  const todoList = document.getElementById('todoList');
  if (!openTasks.length) {
    todoList.innerHTML = '<p class="text-soft" style="font-size:13.5px;padding:6px 0;">Không còn việc nào. Tuyệt vời! </p>';
  } else {
    todoList.innerHTML = openTasks.map(t => {
      const due = t.deadline || today;
      const daysLeft = Math.round((parseDateStr(due) - parseDateStr(today)) / 86400000);
      const badge = daysLeft < 0 ? '<span class="badge badge-danger">Quá hạn</span>'
        : daysLeft === 0 ? '<span class="badge badge-warning">Hôm nay</span>'
        : daysLeft <= 3 ? '<span class="badge badge-warning">Còn ' + daysLeft + ' ngày</span>'
        : '<span class="badge badge-info">' + fmtDateVi(due) + '</span>';
      return '<div class="todo-item"><button class="todo-check" data-todo-toggle="' + t.id + '" title="Đánh dấu hoàn thành"></button>' +
        '<div class="todo-info"><div class="todo-title">' + escapeHtml(t.title) + '</div>' +
        '<div class="todo-meta">' + (t.subject ? '' + escapeHtml(t.subject) + ' • ' : '') + fmtDateVi(due) + '</div></div>' + badge + '</div>';
    }).join('');
    todoList.querySelectorAll('[data-todo-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const tasks = UniDB.getTasks();
      const task = tasks.find(x => x.id === btn.dataset.todoToggle);
      if (task) { task.done = true; UniDB.setTasks(tasks); toast('Đã hoàn thành nhiệm vụ! '); }
    }));
  }

  // Tiến độ công việc = tỷ lệ công việc đã hoàn thành
  const tasks = UniDB.getTasks();
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  document.getElementById('studyProgressBar').style.width = pct + '%';
  document.getElementById('studyProgressText').textContent = pct + '%';
  document.getElementById('studyProgressSub').textContent =
    tasks.length ? ('Đã hoàn thành ' + done + '/' + tasks.length + ' công việc') : 'Chưa có công việc nào — hãy thêm việc đầu tiên!';
}

/* ---------- 5. RENDER UPCOMING EVENTS ---------- */
function renderUpcoming() {
  const today = todayStr();
  const nowTime = new Date().toTimeString().slice(0, 5);
  const upcoming = UniDB.getEvents()
    .filter(e => e.date > today || (e.date === today && (e.allDay || (e.end || e.start || '23:59') >= nowTime)))
    .sort((a, b) => (a.date + (a.allDay ? '00:00' : (a.start || '00:00'))).localeCompare(b.date + (b.allDay ? '00:00' : (b.start || '00:00'))))
    .slice(0, 4);
  const box = document.getElementById('upcomingList');
  if (!upcoming.length) {
    box.innerHTML = '<div class="empty-state"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><h4>Chưa có sự kiện sắp tới</h4><p>Tạo lịch trình mới để không bỏ lỡ cuộc hẹn nào nhé!</p><button type="button" class="btn btn-sm btn-primary empty-cta" data-empty-qa="schedule">+ Thêm lịch trình</button></div>';
    return;
  }
  const monthNames = ['Thg 1', 'Thg 2', 'Thg 3', 'Thg 4', 'Thg 5', 'Thg 6', 'Thg 7', 'Thg 8', 'Thg 9', 'Thg 10', 'Thg 11', 'Thg 12'];
  box.innerHTML = upcoming.map(e => {
    const d = parseDateStr(e.date);
    const rel = e.date === today ? 'Hôm nay' : (addDaysStr(today, 1) === e.date ? 'Ngày mai' : weekdayVi(e.date));
    return '<div class="upcoming-item">' +
      '<div class="upcoming-date"><b>' + d.getDate() + '</b><span>' + monthNames[d.getMonth()] + '</span></div>' +
      '<div class="upcoming-info"><div class="up-name">' + escapeHtml(e.title) + '</div>' +
      '<div class="up-meta">' + rel + ' • ' + (e.allDay ? 'Cả ngày' : escapeHtml(e.start || '') + ' – ' + escapeHtml(e.end || '')) + (e.location ? ' • ' + escapeHtml(e.location) : '') + '</div></div></div>';
  }).join('');
}

/* ---------- 7. RENDER PRODUCTIVITY ---------- */
function renderProductivity() {
  const tasks = UniDB.getTasks();
  const done = tasks.filter(t => t.done).length;
  const left = tasks.length - done;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  document.getElementById('prodDone').textContent = done;
  document.getElementById('prodLeft').textContent = left;
  document.getElementById('prodPercent').textContent = pct + '%';
  document.getElementById('prodPercentBadge').textContent = pct + '%';
  const ring = document.getElementById('prodRing');
  const circumference = 314; // 2πr với r = 50
  ring.style.strokeDashoffset = circumference - circumference * pct / 100;
  let quoteText = 'Deadline đang đến gần, cố lên nhé!';
  if (tasks.length && pct === 100) quoteText = 'Yay! Bạn đã hoàn thành tất cả nhiệm vụ. Xuất sắc!';
  else if (pct >= 70) quoteText = 'Đừng quên nghỉ ngơi để nạp lại năng lượng.';
  else if (pct >= 35) quoteText = 'Cố lên, từng bước nhỏ mỗi ngày!';
  else if (pct > 0) quoteText = 'Làm từng việc một, chắc từng bước.';
  document.getElementById('prodQuote').textContent = quoteText;

  const doneBox = document.getElementById('recentDoneList');
  const doneTasks = tasks.filter(t => t.done).slice(-3).reverse();
  doneBox.innerHTML = doneTasks.length ? doneTasks.map(t =>
    '<div class="done-item"><span class="done-check">✓</span><span class="done-title">' +
    escapeHtml(t.title) + '</span><span class="done-date">' + fmtDateVi(t.deadline || todayStr()) + '</span></div>'
  ).join('') : '<p class="text-soft" style="font-size:13px;padding:6px 0;">Chưa có việc nào hoàn thành gần đây.</p>';
}

/* ---------- 8. NOTE MANAGER ---------- */
const NOTE_COLORS = ['#FFF3D9', '#FFE9F1', '#EFEAFF', '#DFF7F0', '#E2F0FD', '#F3E3CF'];
let selectedNoteColor = NOTE_COLORS[0];

function renderNotes() {
  const notes = UniDB.getNotes().slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const grid = document.getElementById('notesGrid');
  if (!notes.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg></div><h4>Chưa có ghi chú nào</h4><p>Ghi lại ý tưởng, danh sách cần nhớ hoặc thông tin quan trọng.</p><button type="button" class="btn btn-sm btn-primary empty-cta" data-empty-qa="note">+ Thêm ghi chú</button></div>';
    return;
  }
  grid.innerHTML = notes.map(n =>
    '<div class="note-card" style="background:' + safeColor(n.color, NOTE_COLORS[0]) + '">' +
      '<div class="note-actions">' +
        '<button class="mini-btn" data-edit-note="' + n.id + '" title="Sửa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg></button>' +
        '<button class="mini-btn danger" data-del-note="' + n.id + '" title="Xóa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>' +
      '</div>' +
      '<h4>' + escapeHtml(n.title) + '</h4><p>' + escapeHtml(n.content) + '</p>' +
      '<div class="note-date">' + fmtDateVi(n.createdAt) + '</div></div>'
  ).join('');

  grid.querySelectorAll('[data-del-note]').forEach(btn => btn.addEventListener('click', () => {
    if (confirm('Xóa ghi chú này?')) {
      UniDB.setNotes(UniDB.getNotes().filter(n => n.id !== btn.dataset.delNote));
      toast('Đã xóa ghi chú.');
    }
  }));
  grid.querySelectorAll('[data-edit-note]').forEach(btn => btn.addEventListener('click', () => openNoteModal(btn.dataset.editNote)));
}

function buildNoteColors() {
  const box = document.getElementById('noteColors');
  box.innerHTML = NOTE_COLORS.map(c =>
    '<button type="button" class="color-dot' + (c === selectedNoteColor ? ' selected' : '') + '" data-color="' + c + '" style="background:' + c + '"></button>'
  ).join('');
  box.querySelectorAll('.color-dot').forEach(dot => dot.addEventListener('click', () => {
    selectedNoteColor = dot.dataset.color;
    box.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('selected', d === dot));
  }));
}

function openNoteModal(noteId) {
  const form = document.getElementById('noteForm');
  form.reset();
  document.getElementById('noteId').value = '';
  document.getElementById('noteModalTitle').textContent = 'Thêm ghi chú';
  selectedNoteColor = NOTE_COLORS[0];
  if (noteId) {
    const note = UniDB.getNotes().find(n => n.id === noteId);
    if (!note) return;
    document.getElementById('noteModalTitle').textContent = 'Chỉnh sửa ghi chú';
    document.getElementById('noteId').value = note.id;
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content;
    selectedNoteColor = note.color;
  }
  buildNoteColors();
  showModal('noteModal');
}

function saveNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();
  if (!title) { toast('Vui lòng nhập tiêu đề ghi chú!', 'error'); return; }
  const notes = UniDB.getNotes();
  const id = document.getElementById('noteId').value;
  if (id) {
    const note = notes.find(n => n.id === id);
    if (note) { note.title = title; note.content = content; note.color = selectedNoteColor; }
    toast('Đã cập nhật ghi chú!');
  } else {
    notes.push({ id: uid(), title: title, content: content, color: selectedNoteColor, createdAt: todayStr() });
    toast('Yay! Đã thêm ghi chú mới.');
  }
  UniDB.setNotes(notes);
  hideModal('noteModal');
}

/* ---------- 10. QUICK ACTIONS — MODAL GIAO DỊCH / LỊCH / TASK ---------- */
let quickTxType = 'expense';
const EVENT_COLORS = ['#5F6FDB', '#5FA88A', '#C97C8A', '#6B9BD8', '#D9A441', '#C07A63', '#5C9C92', '#B77A9A'];
let selectedEventColor = EVENT_COLORS[0];

function fillCategorySelect() {
  const cats = UniDB.getCategories().filter(c => c.type === quickTxType);
  document.getElementById('txCategory').innerHTML =
    cats.map(c => '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.icon || '') + ' ' + escapeHtml(c.name) + '</option>').join('');
}

function setQuickTxType(type) {
  quickTxType = type;
  document.getElementById('txTypeExpense').className = 'type-btn' + (type === 'expense' ? ' active-expense' : '');
  document.getElementById('txTypeIncome').className = 'type-btn' + (type === 'income' ? ' active-income' : '');
  fillCategorySelect();
}

function openTxModal() {
  document.getElementById('txForm').reset();
  fillWalletSelect(document.getElementById('txWallet'), UniDB.getDefaultWallet());
  document.getElementById('txId').value = '';
  document.getElementById('txDate').value = todayStr();
  document.getElementById('txModalTitle').textContent = 'Thêm giao dịch';
  setQuickTxType('expense');
  showModal('txModal');
}

function saveQuickTx() {
  const name = document.getElementById('txName').value.trim();
  const amount = Number(document.getElementById('txAmount').value);
  const date = document.getElementById('txDate').value;
  if (!name || !amount || amount <= 0 || !date) { toast('Vui lòng điền đủ tên, số tiền và ngày!', 'error'); return; }
  const txs = UniDB.getTransactions();
  txs.push({
    id: uid(), name: name, amount: amount, type: quickTxType, date: date,
    categoryId: document.getElementById('txCategory').value,
    wallet: document.getElementById('txWallet').value,
    note: document.getElementById('txNote').value.trim(), tags: []
  });
  UniDB.setTransactions(txs);
  hideModal('txModal');
  toast(quickTxType === 'income' ? 'Yay! Đã thêm khoản thu mới.' : 'Đã thêm giao dịch chi tiêu.');
}

function buildEventColors() {
  const box = document.getElementById('eventColors');
  box.innerHTML = EVENT_COLORS.map(c =>
    '<button type="button" class="color-dot' + (c === selectedEventColor ? ' selected' : '') + '" data-color="' + c + '" style="background:' + c + '"></button>'
  ).join('');
  box.querySelectorAll('.color-dot').forEach(dot => dot.addEventListener('click', () => {
    selectedEventColor = dot.dataset.color;
    box.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('selected', d === dot));
  }));
}

function openEventModal() {
  document.getElementById('eventForm').reset();
  document.getElementById('eventId').value = '';
  document.getElementById('eventDate').value = todayStr();
  document.getElementById('eventStart').value = '08:00';
  document.getElementById('eventEnd').value = '09:00';
  document.getElementById('eventModalTitle').textContent = 'Thêm lịch trình';
  selectedEventColor = EVENT_COLORS[0];
  buildEventColors();
  showModal('eventModal');
}

function saveQuickEvent() {
  const title = document.getElementById('eventTitle').value.trim();
  const date = document.getElementById('eventDate').value;
  const start = document.getElementById('eventStart').value;
  const end = document.getElementById('eventEnd').value;
  if (!title || !date || !start || !end) { toast('Vui lòng điền đủ thông tin lịch trình!', 'error'); return; }
  if (end <= start) { toast('Giờ kết thúc phải sau giờ bắt đầu!', 'error'); return; }
  const events = UniDB.getEvents();
  events.push({
    id: uid(), title: title, date: date, start: start, end: end,
    type: document.getElementById('eventType').value,
    color: selectedEventColor,
    location: document.getElementById('eventLocation').value.trim(),
    desc: '', allDay: false, reminder: '15m'
  });
  UniDB.setEvents(events);
  hideModal('eventModal');
  toast('Yay! Đã thêm lịch trình mới.');
}

function openTaskModal() {
  document.getElementById('taskForm').reset();
  document.getElementById('taskDeadline').value = todayStr();
  showModal('taskModal');
}

function saveQuickTask() {
  const title = document.getElementById('taskTitle').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  if (!title || !deadline) { toast('Vui lòng nhập tên công việc và deadline!', 'error'); return; }
  const tasks = UniDB.getTasks();
  tasks.push({
    id: uid(), title: title, deadline: deadline,
    priority: document.getElementById('taskPriority').value,
    subject: document.getElementById('taskSubject').value.trim(), done: false
  });
  UniDB.setTasks(tasks);
  hideModal('taskModal');
  toast('Yay! Bạn đã thêm một nhiệm vụ mới.');
}

/* ---------- 11. KHỞI TẠO TRANG CHỦ ---------- */
function renderDashboard() {
  renderWelcome();
  renderFinancial();
  renderStudy();
  renderUpcoming();
  renderProductivity();
  renderNotes();
  scheduleDashboardMasonry();
}

let dashboardMasonryFrame = 0;
let dashboardMasonryObserver = null;

function scheduleDashboardMasonry() {
  // Đã chuyển sang CSS Grid 2 cột ổn định, không cần tính toán gridRowEnd thủ công
}

function initDashboardMasonry() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-empty-qa]');
    if (!btn) return;
    const action = btn.dataset.emptyQa;
    if (action === 'transaction') openTxModal();
    else if (action === 'schedule') openEventModal();
    else if (action === 'task') openTaskModal();
    else if (action === 'note') openNoteModal();
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initCommunityQuotes();
  renderDashboard();
  initDemoLogin();
  initDashboardMasonry();

  // Cập nhật tự động khi dữ liệu thay đổi ở bất kỳ trang nào
  window.addEventListener('unispace:change', renderDashboard);
  window.addEventListener('unispace:themechange', drawFinanceChart);
  document.addEventListener('unispace:languagechange', () => {
    updateAccountDisplay(safeStorageGet(USER_NAME_KEY, '') || 'Khách');
    renderWelcome();
  });
  window.setInterval(renderWelcome, 60_000);

  // Quick Actions
  document.querySelectorAll('.qa-btn').forEach(btn => btn.addEventListener('click', () => {
    const action = btn.dataset.qa;
    if (action === 'transaction') openTxModal();
    else if (action === 'schedule') openEventModal();
    else if (action === 'task') openTaskModal();
    else if (action === 'note') openNoteModal();
    else if (action === 'group') window.location.href = 'expense.html#group';
  }));

  // Form giao dịch nhanh
  document.getElementById('txTypeExpense').addEventListener('click', () => setQuickTxType('expense'));
  document.getElementById('txTypeIncome').addEventListener('click', () => setQuickTxType('income'));
  document.getElementById('txSaveBtn').addEventListener('click', saveQuickTx);
  document.getElementById('txForm').addEventListener('submit', e => { e.preventDefault(); saveQuickTx(); });

  // Form lịch nhanh
  document.getElementById('eventSaveBtn').addEventListener('click', saveQuickEvent);
  document.getElementById('eventForm').addEventListener('submit', e => { e.preventDefault(); saveQuickEvent(); });

  // Form task nhanh
  document.getElementById('taskSaveBtn').addEventListener('click', saveQuickTask);
  document.getElementById('taskForm').addEventListener('submit', e => { e.preventDefault(); saveQuickTask(); });

  // Notes
  document.getElementById('addNoteBtn').addEventListener('click', () => openNoteModal());
  document.getElementById('noteSaveBtn').addEventListener('click', saveNote);
  document.getElementById('noteForm').addEventListener('submit', e => { e.preventDefault(); saveNote(); });

  const quickAction = new URLSearchParams(window.location.search).get('quick');
  if (quickAction) {
    window.setTimeout(() => {
      if (quickAction === 'transaction') openTxModal();
      else if (quickAction === 'schedule') openEventModal();
      else if (quickAction === 'task') openTaskModal();
      else if (quickAction === 'note') openNoteModal();
      else if (quickAction === 'group') window.location.href = 'expense.html#group';
      window.history.replaceState({}, '', window.location.pathname);
    }, 0);
  }
});

/* Email: bỏ qua nút mở modal EmailJS; máy tính mở Gmail (giữ đủ tiêu đề/nội dung), điện thoại mở ứng dụng thư */
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="mailto:"]');
  if (!link || link.hasAttribute('data-open-email-modal')) return;
  const rawHref = link.getAttribute('href') || '';
  const bodyPart = rawHref.slice(7);
  const qIdx = bodyPart.indexOf('?');
  const address = qIdx === -1 ? bodyPart : bodyPart.slice(0, qIdx);
  const query = qIdx === -1 ? '' : bodyPart.slice(qIdx + 1);
  if (navigator.clipboard && address) {
    navigator.clipboard.writeText(address).then(() => toast('Đã sao chép địa chỉ email.')).catch(() => {});
  }
  if (!window.matchMedia('(pointer: coarse)').matches) {
    event.preventDefault();
    const params = new URLSearchParams(query);
    let gmailUrl = 'https://mail.google.com/mail/?view=cm&to=' + encodeURIComponent(address);
    if (params.get('subject')) gmailUrl += '&su=' + encodeURIComponent(params.get('subject'));
    if (params.get('body')) gmailUrl += '&body=' + encodeURIComponent(params.get('body'));
    window.open(gmailUrl, '_blank', 'noopener');
  }
});
