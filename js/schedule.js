'use strict';

/* ---------- 1. HẰNG SỐ & TRẠNG THÁI ---------- */
const HOUR_START = 0;          // Giờ bắt đầu lưới thời gian (đủ 24 giờ, tự cuộn tới 06:00)
const HOUR_END = 24;           // Giờ kết thúc lưới thời gian (00:00 -> 24:00)
let initialGridScrolled = false;
const SLOT_HEIGHT = 52;        // Chiều cao mỗi ô giờ (px)
const RECURRENCE_WEEKS = 12;   // Sự kiện lặp được sinh sẵn cho 12 tuần
const DAY_COPY_MIME = 'application/x-unispace-day';
const EVENT_COPY_MIME = 'application/x-unispace-event-copy';

const EVENT_TYPES = {
  study:    { name: 'Cuộc họp',      icon: '', color: '#5F6FDB' },
  homework: { name: 'Việc cần nộp',       icon: '', color: '#5FA88A' },
  deadline: { name: 'Deadline',      icon: '', color: '#C07A63' },
  exam:     { name: 'Lịch hẹn',        icon: '', color: '#B77A9A' },
  work:     { name: 'Làm thêm',      icon: '', color: '#5C9C92' },
  personal: { name: 'Cá nhân',       icon: '', color: '#6B9BD8' },
  fun:      { name: 'Giải trí',      icon: '', color: '#C97C8A' },
  group:    { name: 'Sự kiện nhóm',  icon: '', color: '#D9A441' }
};
const EVENT_COLORS = ['#5F6FDB', '#5FA88A', '#C97C8A', '#6B9BD8', '#D9A441', '#C07A63', '#5C9C92', '#B77A9A'];

const calState = {
  view: 'week',                       // Chế độ xem hiện tại
  anchor: todayStr(),                 // Ngày neo (ngày/tháng đang xem)
  search: '',                         // Từ khóa tìm kiếm
  hiddenTypes: new Set(),             // Loại sự kiện đang ẩn
  miniMonth: null                     // Tháng của mini calendar
};
let selectedEventColor = EVENT_COLORS[0];
let selectedCustomDays = new Set();
let detailEventId = null;
let pendingImport = null;
let suppressCalendarClickUntil = 0;

/* ---------- 2. HÀM TIỆN ÍCH THỜI GIAN ---------- */
function timeToMinutes(t) {
  const [h, m] = String(t || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}
function minutesToTime(mins) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(mins)));
  const h = Math.floor(clamped / 60), m = clamped % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
/** Thứ 2 của tuần chứa ngày cho trước (tuần bắt đầu thứ 2) */
function mondayOf(dateStr) {
  const d = parseDateStr(dateStr);
  const dow = (d.getDay() + 6) % 7; // Thứ 2 = 0
  d.setDate(d.getDate() - dow);
  return toDateStr(d);
}
function weekDates(dateStr) {
  const mon = mondayOf(dateStr);
  return Array.from({ length: 7 }, (_, i) => addDaysStr(mon, i));
}
function monthGridDates(dateStr) {
  const d = parseDateStr(dateStr);
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const start = mondayOf(toDateStr(first));
  return Array.from({ length: 42 }, (_, i) => addDaysStr(start, i));
}

/* ---------- 3. LỌC SỰ KIỆN ---------- */
function visibleEvents() {
  return UniDB.getEvents().filter(e => {
    if (calState.hiddenTypes.has(e.type)) return false;
    if (calState.search) {
      const hay = (e.title + ' ' + (e.location || '') + ' ' + (e.desc || '')).toLowerCase();
      if (!hay.includes(calState.search.toLowerCase())) return false;
    }
    return true;
  });
}
function eventsOn(dateStr) {
  return visibleEvents().filter(e => e.date === dateStr)
    .sort((a, b) => (a.allDay ? '00:00' : (a.start || '00:00')).localeCompare(b.allDay ? '00:00' : (b.start || '00:00')));
}

function eventIsPast(e) {
  const today = todayStr();
  if (e.date < today) return true;
  if (e.date > today || e.allDay) return false;
  const now = new Date();
  return timeToMinutes(e.end || e.start) < now.getHours() * 60 + now.getMinutes();
}

/* ---------- 4. MINI CALENDAR ---------- */
function renderMiniCalendar() {
  const anchor = parseDateStr(calState.miniMonth || calState.anchor);
  const year = anchor.getFullYear(), month = anchor.getMonth();
  const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  document.getElementById('miniMonthLabel').textContent = monthNames[month] + ' ' + year;

  const first = new Date(year, month, 1);
  const start = mondayOf(toDateStr(first));
  const today = todayStr();
  const eventDates = new Set(UniDB.getEvents().map(e => e.date));

  let html = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => '<span class="mc-dow">' + d + '</span>').join('');
  for (let i = 0; i < 42; i++) {
    const dateStr = addDaysStr(start, i);
    const d = parseDateStr(dateStr);
    const cls = ['mc-day'];
    if (d.getMonth() !== month) cls.push('other-month');
    if (dateStr === today) cls.push('today');
    if (dateStr === calState.anchor) cls.push('selected');
    if (eventDates.has(dateStr)) cls.push('has-event');
    html += '<button class="' + cls.join(' ') + '" data-date="' + dateStr + '">' + d.getDate() + '</button>';
  }
  const box = document.getElementById('miniCal');
  box.innerHTML = html;
  box.querySelectorAll('.mc-day').forEach(btn => btn.addEventListener('click', () => {
    calState.anchor = btn.dataset.date;
    calState.miniMonth = btn.dataset.date;
    renderCalendar();
  }));
}

/* ---------- 5. LỌC THEO LOẠI SỰ KIỆN ---------- */
function renderTypeFilters() {
  const events = UniDB.getEvents();
  const box = document.getElementById('typeFilters');
  box.innerHTML = Object.entries(EVENT_TYPES).map(([key, info]) => {
    const count = events.filter(e => e.type === key).length;
    const off = calState.hiddenTypes.has(key);
    return '<div class="type-filter-item' + (off ? ' off' : '') + '" data-type="' + key + '">' +
      '<span class="tf-dot" style="background:' + info.color + '"></span>' +
      '<span>' + info.icon + ' ' + info.name + '</span>' +
      '<span class="tf-count">' + count + '</span></div>';
  }).join('');
  box.querySelectorAll('.type-filter-item').forEach(item => item.addEventListener('click', () => {
    const type = item.dataset.type;
    if (calState.hiddenTypes.has(type)) calState.hiddenTypes.delete(type);
    else calState.hiddenTypes.add(type);
    renderCalendar();
  }));
}

/* ---------- 6. TASK MANAGER ---------- */
function renderTasks() {
  const tasks = UniDB.getTasks().slice().sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''));
  const box = document.getElementById('taskList');
  if (!tasks.length) {
    box.innerHTML = '<div class="empty-state" style="padding:18px"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div><h4>Chưa có công việc</h4><p>Thêm việc đầu tiên để theo dõi tiến độ nhé!</p><button type="button" class="btn btn-sm btn-primary empty-cta" id="emptyAddTaskBtn">+ Thêm công việc</button></div>';
    const emptyBtn = document.getElementById('emptyAddTaskBtn');
    if (emptyBtn) emptyBtn.addEventListener('click', () => openTaskModal());
    return;
  }
  const prioNames = { low: 'Thấp', medium: 'Trung bình', high: 'Cao' };
  box.innerHTML = tasks.map(t =>
    '<div class="task-item">' +
      '<button class="task-check' + (t.done ? ' done' : '') + '" data-task-toggle="' + escapeHtml(t.id) + '" title="Đánh dấu hoàn thành">' + (t.done ? '✓' : '') + '</button>' +
      '<div class="task-info"><div class="task-title' + (t.done ? ' done' : '') + '">' + escapeHtml(t.title) + '</div>' +
      '<div class="task-meta"><span>' + fmtDateVi(t.deadline) + '</span>' +
      '<span class="prio prio-' + escapeHtml(t.priority || 'medium') + '">' + (prioNames[t.priority] || escapeHtml(t.priority || '')) + '</span>' +
      (t.subject ? '<span>' + escapeHtml(t.subject) + '</span>' : '') + '</div></div>' +
      '<button class="mini-btn" data-task-edit="' + escapeHtml(t.id) + '" title="Sửa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg></button>' +
      '<button class="mini-btn danger" data-task-del="' + escapeHtml(t.id) + '" title="Xóa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
      '</div>').join('');

  box.querySelectorAll('[data-task-toggle]').forEach(b => b.addEventListener('click', () => {
    const tasks = UniDB.getTasks();
    const t = tasks.find(x => x.id === b.dataset.taskToggle);
    if (t) {
      t.done = !t.done;
      UniDB.setTasks(tasks);
      if (t.done) toast('Yay! Bạn đã hoàn thành nhiệm vụ. ');
    }
  }));
  box.querySelectorAll('[data-task-edit]').forEach(b => b.addEventListener('click', () => openTaskModal(b.dataset.taskEdit)));
  box.querySelectorAll('[data-task-del]').forEach(b => b.addEventListener('click', () => {
    if (confirm('Xóa công việc này?')) {
      UniDB.setTasks(UniDB.getTasks().filter(t => t.id !== b.dataset.taskDel));
      toast('Đã xóa công việc.');
    }
  }));
}

function openTaskModal(taskId) {
  const form = document.getElementById('taskForm');
  form.reset();
  document.getElementById('taskId').value = '';
  document.getElementById('taskModalTitle').textContent = 'Thêm công việc';
  document.getElementById('taskDeadline').value = calState.anchor;
  if (taskId) {
    const t = UniDB.getTasks().find(x => x.id === taskId);
    if (!t) return;
    document.getElementById('taskModalTitle').textContent = 'Chỉnh sửa công việc';
    document.getElementById('taskId').value = t.id;
    document.getElementById('taskTitle').value = t.title;
    document.getElementById('taskDeadline').value = t.deadline;
    document.getElementById('taskPriority').value = t.priority;
    document.getElementById('taskSubject').value = t.subject || '';
  }
  showModal('taskModal');
}

function saveTask() {
  const title = document.getElementById('taskTitle').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  if (!title || !deadline) { toast('Vui lòng nhập tên công việc và deadline!', 'error'); return; }
  const tasks = UniDB.getTasks();
  const id = document.getElementById('taskId').value;
  const data = {
    title: title, deadline: deadline,
    priority: document.getElementById('taskPriority').value,
    subject: document.getElementById('taskSubject').value.trim()
  };
  if (id) {
    const t = tasks.find(x => x.id === id);
    if (t) Object.assign(t, data);
    toast('Đã cập nhật công việc!');
  } else {
    tasks.push(Object.assign({ id: uid(), done: false }, data));
    toast('Yay! Đã thêm công việc mới.');
  }
  UniDB.setTasks(tasks);
  hideModal('taskModal');
}

/* ---------- 7. RENDER CÁC CHẾ ĐỘ XEM ---------- */
function renderCalendar() {
  renderMiniCalendar();
  renderTypeFilters();
  renderTasks();

  // Chuyển chế độ xem
  document.querySelectorAll('#viewSwitch button').forEach(b => b.classList.toggle('active', b.dataset.view === calState.view));
  ['day', 'week', 'month', 'agenda'].forEach(v => {
    document.getElementById('view' + v.charAt(0).toUpperCase() + v.slice(1)).classList.toggle('active', v === calState.view);
  });

  const anchor = calState.anchor;
  if (calState.view === 'day') renderDayView(anchor);
  else if (calState.view === 'week') renderWeekView(anchor);
  else if (calState.view === 'month') renderMonthView(anchor);
  else renderAgendaView(anchor);
}

function calTitleText() {
  const d = parseDateStr(calState.anchor);
  const monthNames = ['tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6', 'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'];
  if (calState.view === 'day') return fmtDateFull(calState.anchor);
  if (calState.view === 'week') {
    const dates = weekDates(calState.anchor);
    return fmtDateVi(dates[0]) + ' – ' + fmtDateVi(dates[6]);
  }
  if (calState.view === 'month') return monthNames[d.getMonth()] + ' ' + d.getFullYear();
  return 'Lịch trình sắp tới';
}

/** Chia cột song song cho các sự kiện trùng khung giờ trong cùng 1 ngày */
function layoutDayEvents(dayEvents) {
  const items = dayEvents.map(ev => {
    const s = timeToMinutes(ev.start);
    const e = Math.max(s + 15, timeToMinutes(ev.end));
    return { ev: ev, start: s, end: e, col: 0, totalCols: 1 };
  }).sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));

  let cluster = [];
  let clusterEnd = -1;
  const flushCluster = () => {
    if (!cluster.length) return;
    const colEnds = [];
    cluster.forEach(item => {
      let placed = -1;
      for (let c = 0; c < colEnds.length; c++) {
        if (colEnds[c] <= item.start) { placed = c; break; }
      }
      if (placed === -1) { placed = colEnds.length; colEnds.push(item.end); }
      else colEnds[placed] = item.end;
      item.col = placed;
    });
    const total = Math.max(1, colEnds.length);
    cluster.forEach(item => { item.totalCols = total; });
    cluster = [];
    clusterEnd = -1;
  };

  items.forEach(item => {
    if (!cluster.length || item.start < clusterEnd) {
      cluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.end);
    } else {
      flushCluster();
      cluster.push(item);
      clusterEnd = item.end;
    }
  });
  flushCluster();
  return items;
}

/** Tạo HTML khối sự kiện cho lưới giờ (week/day), hỗ trợ sự kiện trùng giờ nằm cạnh nhau */
function eventBlockHtml(e, col, totalCols) {
  const startMin = timeToMinutes(e.start);
  const endMin = Math.max(startMin, timeToMinutes(e.end));
  const gridStartMin = HOUR_START * 60;
  const gridEndMin = HOUR_END * 60;
  const visibleStart = Math.max(startMin, gridStartMin);
  const visibleEnd = Math.max(visibleStart, Math.min(endMin, gridEndMin));
  const gridEnd = (HOUR_END - HOUR_START) * SLOT_HEIGHT;
  const top = Math.min(gridEnd - 24, Math.max(0, (visibleStart - gridStartMin) / 60 * SLOT_HEIGHT));
  const height = Math.max(24, Math.min(gridEnd - top, (visibleEnd - visibleStart) / 60 * SLOT_HEIGHT));
  const cols = Math.max(1, totalCols || 1);
  const colIdx = Math.max(0, col || 0);
  const posStyle = cols > 1
    ? ('left:calc(2px + ' + (colIdx * 100 / cols).toFixed(2) + '%);width:calc(' + (100 / cols).toFixed(2) + '% - 4px);right:auto;')
    : '';
  return '<div class="cal-event' + (eventIsPast(e) ? ' past-event' : '') + '" draggable="true" data-event="' + escapeHtml(e.id) + '" ' +
    'style="top:' + top + 'px;height:' + height + 'px;' + posStyle + 'background:' + safeColor(e.color, EVENT_COLORS[0]) + '">' +
    '<div class="ce-title">' + escapeHtml(e.title) + '</div>' +
    '<div class="ce-time">' + escapeHtml(e.start || '') + ' – ' + escapeHtml(e.end || '') + '</div></div>';
}

/** Render lưới giờ dùng chung cho Day & Week view */
function renderTimeGrid(boxId, dates) {
  const today = todayStr();
  const hours = [];
  for (let h = HOUR_START; h < HOUR_END; h++) hours.push(h);

  const isWeek = dates.length > 1;
  let html = (isWeek ? '<div class="cal-scroll-x"><div class="cal-week-inner">' : '') +
    '<div class="cal-head-row"><div></div><div class="cal-head-days ' + (isWeek ? 'week' : 'day') + '">';
  dates.forEach(dateStr => {
    const d = parseDateStr(dateStr);
    html += '<div class="cal-head-day' + (dateStr === today ? ' today' : '') + '" data-date="' + dateStr + '" draggable="true" title="Giữ Ctrl và kéo ngày này sang ngày khác để sao chép lịch cả ngày">' +
      '<div class="chd-dow">' + weekdayVi(dateStr) + '</div>' +
      '<span class="chd-num">' + d.getDate() + '</span></div>';
  });
  html += '</div></div>';

  // Hàng sự kiện cả ngày
  html += '<div class="allday-row"><div class="allday-label">Cả ngày</div><div class="allday-days ' + (dates.length === 1 ? 'day' : 'week') + '">';
  dates.forEach(dateStr => {
    const allDayEvents = eventsOn(dateStr).filter(e => e.allDay);
    html += '<div class="day-col' + (dateStr === today ? ' today-col' : '') + '" data-date="' + dateStr + '">' +
      allDayEvents.map(e => '<div class="cal-event allday-event' + (eventIsPast(e) ? ' past-event' : '') + '" draggable="true" data-event="' + escapeHtml(e.id) + '" style="background:' + safeColor(e.color, EVENT_COLORS[0]) + '">' +
        '<div class="ce-title">' + escapeHtml(e.title) + '</div></div>').join('') + '</div>';
  });
  html += '</div></div>';

  // Lưới giờ
  html += '<div class="time-grid"><div class="time-gutter">' +
    hours.map(h => '<div class="tg-hour">' + String(h).padStart(2, '0') + ':00</div>').join('') +
    '</div><div class="days-area ' + (dates.length === 1 ? 'day' : 'week') + '">';
  dates.forEach(dateStr => {
    html += '<div class="day-col' + (dateStr === today ? ' today-col' : '') + '" data-date="' + dateStr + '">';
    for (let h = HOUR_START; h < HOUR_END; h++) {
      html += '<div class="slot" data-date="' + dateStr + '" data-hour="' + h + '"></div>';
    }
    // Sự kiện có giờ
    layoutDayEvents(eventsOn(dateStr).filter(e => !e.allDay)).forEach(item => { html += eventBlockHtml(item.ev, item.col, item.totalCols); });
    // Đường kẻ giờ hiện tại
    if (dateStr === today) {
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      if (nowMin >= HOUR_START * 60 && nowMin <= HOUR_END * 60) {
        const top = (nowMin - HOUR_START * 60) / 60 * SLOT_HEIGHT;
        html += '<div class="now-line" style="top:' + top + 'px"></div>';
      }
    }
    html += '</div>';
  });
  html += '</div></div>' + (isWeek ? '</div></div>' : '');

  const box = document.getElementById(boxId);
  box.innerHTML = html;
  document.getElementById('calTitle').textContent = calTitleText();
  bindTimeGridEvents(box);
  if (!initialGridScrolled) {
    initialGridScrolled = true;
    const calCard = document.querySelector('.cal-card');
    if (calCard) requestAnimationFrame(() => { calCard.scrollTop = 6 * SLOT_HEIGHT; });
  }
}

function renderDayView(dateStr) { renderTimeGrid('viewDay', [dateStr]); }
function renderWeekView(dateStr) { renderTimeGrid('viewWeek', weekDates(dateStr)); }

/** Month View */
function renderMonthView(dateStr) {
  const dates = monthGridDates(dateStr);
  const today = todayStr();
  const month = parseDateStr(dateStr).getMonth();
  let html = '<div class="cal-scroll-x"><div class="month-grid">' +
    ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'].map(d => '<div class="month-dow">' + d + '</div>').join('');
  dates.forEach(ds => {
    const d = parseDateStr(ds);
    const dayEvents = eventsOn(ds);
    const shown = dayEvents.slice(0, 3);
    html += '<div class="month-cell' + (d.getMonth() !== month ? ' other-month' : '') + (ds === today ? ' today-cell' : '') + '" data-date="' + ds + '" draggable="true" title="Giữ Ctrl và kéo ngày này sang ngày khác để sao chép lịch cả ngày">' +
      '<span class="mc-num">' + d.getDate() + '</span>' +
      '<div class="month-events">' +
      shown.map(e => '<div class="month-event-chip' + (eventIsPast(e) ? ' past-event' : '') + '" data-event="' + escapeHtml(e.id) + '" style="background:' + safeColor(e.color, EVENT_COLORS[0]) + '">' + (e.allDay ? '' : escapeHtml(e.start || '') + ' ') + escapeHtml(e.title) + '</div>').join('') +
      (dayEvents.length > 3 ? '<span class="month-more">+' + (dayEvents.length - 3) + ' sự kiện nữa</span>' : '') +
      '</div></div>';
  });
  html += '</div></div>';
  const box = document.getElementById('viewMonth');
  box.innerHTML = html;
  document.getElementById('calTitle').textContent = calTitleText();

  // Ctrl + kéo ô ngày sang ngày khác -> sao chép toàn bộ lịch trong ngày
  box.querySelectorAll('.month-cell').forEach(cell => {
    cell.addEventListener('click', e => {
      if (Date.now() < suppressCalendarClickUntil) { e.preventDefault(); return; }
      if (e.target.closest('.month-event-chip')) return;
      openEventModal(null, cell.dataset.date);
    });
    cell.addEventListener('dragstart', e => {
      if (!e.ctrlKey) { e.preventDefault(); return; }
      e.dataTransfer.setData(DAY_COPY_MIME, cell.dataset.date);
      e.dataTransfer.setData('text/plain', 'copy-day:' + cell.dataset.date);
      e.dataTransfer.effectAllowed = 'copy';
      cell.classList.add('copying-day');
    });
    cell.addEventListener('dragend', () => {
      cell.classList.remove('copying-day');
      suppressCalendarClickUntil = Date.now() + 500;
    });
    cell.addEventListener('dragover', e => {
      if (!Array.from(e.dataTransfer.types || []).includes(DAY_COPY_MIME)) return;
      e.preventDefault(); cell.classList.add('copy-target');
    });
    cell.addEventListener('dragleave', e => { if (!cell.contains(e.relatedTarget)) cell.classList.remove('copy-target'); });
    cell.addEventListener('drop', e => {
      const sourceDate = e.dataTransfer.getData(DAY_COPY_MIME);
      if (!sourceDate) return;
      e.preventDefault(); e.stopPropagation(); cell.classList.remove('copy-target');
      copyDaySchedule(sourceDate, cell.dataset.date);
    });
  });
  box.querySelectorAll('.month-event-chip').forEach(chip => chip.addEventListener('click', e => {
    e.stopPropagation();
    showEventDetail(chip.dataset.event);
  }));
}

/** Agenda View — danh sách theo ngày */
function renderAgendaView(dateStr) {
  const start = calState.search ? addDaysStr(todayStr(), -30) : dateStr;
  const all = visibleEvents()
    .filter(e => e.date >= start)
    .sort((a, b) => (a.date + (a.allDay ? '00:00' : (a.start || '00:00'))).localeCompare(b.date + (b.allDay ? '00:00' : (b.start || '00:00'))));
  const byDate = {};
  all.forEach(e => { (byDate[e.date] = byDate[e.date] || []).push(e); });
  const dateKeys = Object.keys(byDate).sort().slice(0, 30);

  const box = document.getElementById('viewAgenda');
  if (!dateKeys.length) {
    box.innerHTML = '<div class="empty-state"><div class="empty-emoji"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><h4>Không có sự kiện nào</h4><p>Tạo sự kiện mới để bắt đầu sắp xếp lịch trình nhé!</p><button type="button" class="btn btn-sm btn-primary empty-cta" id="emptyCreateEventBtn">+ Tạo sự kiện</button></div>';
    const emptyEvtBtn = document.getElementById('emptyCreateEventBtn');
    if (emptyEvtBtn) emptyEvtBtn.addEventListener('click', () => openEventModal());
  } else {
    const monthNames = ['Thg 1', 'Thg 2', 'Thg 3', 'Thg 4', 'Thg 5', 'Thg 6', 'Thg 7', 'Thg 8', 'Thg 9', 'Thg 10', 'Thg 11', 'Thg 12'];
    box.innerHTML = dateKeys.map(ds => {
      const d = parseDateStr(ds);
      return '<div class="agenda-day">' +
        '<div class="agenda-day-head"><div class="agenda-date-badge"><b>' + d.getDate() + '</b><span>' + monthNames[d.getMonth()] + '</span></div>' +
        '<div><h4>' + weekdayVi(ds) + '</h4><p>' + fmtDateVi(ds) + ' • ' + byDate[ds].length + ' sự kiện</p></div></div>' +
        byDate[ds].map(e =>
          '<div class="agenda-item' + (eventIsPast(e) ? ' past-event' : '') + '" data-event="' + escapeHtml(e.id) + '">' +
          '<span class="ai-dot" style="background:' + safeColor(e.color, EVENT_COLORS[0]) + '"></span>' +
          '<span class="ai-time">' + (e.allDay ? 'Cả ngày' : escapeHtml(e.start || '') + ' – ' + escapeHtml(e.end || '')) + '</span>' +
          '<span class="ai-title">' + escapeHtml(e.title) + '</span>' +
          (e.location ? '<span class="ai-loc">' + escapeHtml(e.location) + '</span>' : '') +
          '</div>').join('') + '</div>';
    }).join('');
    box.querySelectorAll('.agenda-item').forEach(item => item.addEventListener('click', () => showEventDetail(item.dataset.event)));
  }
  document.getElementById('calTitle').textContent = calTitleText();
}

/* ---------- 8. TƯƠNG TÁC LƯỚI GIỜ: TẠO MỚI, KÉO THẢ, XEM CHI TIẾT ---------- */
/**
 * Sao chép toàn bộ lịch trong một ngày sang ngày đích.
 * Các thuộc tính sự kiện (giờ, loại, màu, nhắc nhở, địa điểm, mô tả,
 * cả ngày và cấu hình lặp) được giữ lại; chỉ tạo ID/series mới.
 * Tasks có deadline trong ngày cũng được nhân bản, đặt trạng thái chưa hoàn thành.
 */
function copyDaySchedule(sourceDate, targetDate) {
  const english = safeStorageGet('unispace_language', 'vi') === 'en';
  if (!sourceDate || !targetDate || sourceDate === targetDate) {
    if (sourceDate === targetDate) toast(english ? 'Drop onto a different date to copy this schedule.' : 'Hãy thả vào một ngày khác ngày nguồn để sao chép.', 'info');
    return;
  }

  const sourceEvents = UniDB.getEvents().filter(event => event.date === sourceDate);
  const sourceTasks = UniDB.getTasks().filter(task => task.deadline === sourceDate);
  if (!sourceEvents.length && !sourceTasks.length) {
    toast(english ? 'There are no events or tasks to copy from this date.' : 'Ngày nguồn không có lịch trình hoặc công việc để sao chép.', 'info');
    return;
  }

  const seriesIds = new Map();
  const copiedEvents = sourceEvents.map(event => {
    const copy = JSON.parse(JSON.stringify(event));
    copy.id = uid();
    copy.date = targetDate;
    if (event.seriesId) {
      if (!seriesIds.has(event.seriesId)) seriesIds.set(event.seriesId, uid());
      copy.seriesId = seriesIds.get(event.seriesId);
    }
    return copy;
  });

  const copiedTasks = sourceTasks.map(task => {
    const copy = JSON.parse(JSON.stringify(task));
    copy.id = uid();
    copy.deadline = targetDate;
    copy.done = false;
    return copy;
  });

  if (copiedEvents.length) UniDB.setEvents(UniDB.getEvents().concat(copiedEvents));
  if (copiedTasks.length) UniDB.setTasks(UniDB.getTasks().concat(copiedTasks));
  toast(english
    ? 'Copied ' + copiedEvents.length + ' event(s) and ' + copiedTasks.length + ' task(s) to ' + fmtDateVi(targetDate) + '.'
    : 'Đã sao chép ' + copiedEvents.length + ' sự kiện và ' + copiedTasks.length + ' công việc sang ' + fmtDateVi(targetDate) + '.');
}

function copyEventToDate(eventId, targetDate) {
  const source = UniDB.getEvents().find(event => event.id === eventId);
  if (!source || !targetDate) return;
  const copy = JSON.parse(JSON.stringify(source));
  copy.id = uid();
  copy.date = targetDate;
  if (copy.seriesId) copy.seriesId = uid();
  UniDB.setEvents(UniDB.getEvents().concat(copy));
  const english = safeStorageGet('unispace_language', 'vi') === 'en';
  toast(english ? 'Copied “' + copy.title + '” to ' + fmtDateVi(targetDate) + '.' : 'Đã sao chép “' + copy.title + '” sang ' + fmtDateVi(targetDate) + '.');
}

function bindTimeGridEvents(box) {
  // Bấm vào ô trống -> tạo sự kiện tại giờ đó
  box.querySelectorAll('.slot').forEach(slot => slot.addEventListener('click', () => {
    const hour = Number(slot.dataset.hour);
    openEventModal(null, slot.dataset.date, minutesToTime(hour * 60), minutesToTime(Math.min(hour * 60 + 60, 23 * 60 + 59)));
  }));

  // Bấm vào tiêu đề ngày -> chuyển sang Day View; giữ Ctrl + kéo để sao chép cả ngày
  box.querySelectorAll('.cal-head-day').forEach(head => {
    head.addEventListener('click', e => {
      if (Date.now() < suppressCalendarClickUntil) { e.preventDefault(); return; }
      calState.anchor = head.dataset.date;
      calState.view = 'day';
      renderCalendar();
    });
    head.addEventListener('dragstart', e => {
      if (!e.ctrlKey) { e.preventDefault(); return; }
      e.dataTransfer.setData(DAY_COPY_MIME, head.dataset.date);
      e.dataTransfer.setData('text/plain', 'copy-day:' + head.dataset.date);
      e.dataTransfer.effectAllowed = 'copy';
      head.classList.add('copying-day');
    });
    head.addEventListener('dragend', () => {
      head.classList.remove('copying-day');
      suppressCalendarClickUntil = Date.now() + 500;
    });
  });

  // Sự kiện: bấm để xem chi tiết, kéo thả để đổi thời gian
  box.querySelectorAll('.cal-event').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      showEventDetail(el.dataset.event);
    });
    el.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', el.dataset.event);
      if (e.ctrlKey) {
        e.dataTransfer.setData(EVENT_COPY_MIME, '1');
        e.dataTransfer.effectAllowed = 'copy';
      } else {
        e.dataTransfer.effectAllowed = 'move';
      }
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
  });

  // Vùng thả: cột ngày
  box.querySelectorAll('.day-col').forEach(col => {
    col.addEventListener('dragover', e => {
      e.preventDefault();
      const types = Array.from(e.dataTransfer.types || []);
      const isCopy = types.includes(DAY_COPY_MIME) || types.includes(EVENT_COPY_MIME);
      col.classList.toggle('copy-target', isCopy);
      col.classList.toggle('drop-target', !isCopy);
    });
    col.addEventListener('dragleave', e => {
      if (!col.contains(e.relatedTarget)) col.classList.remove('drop-target', 'copy-target');
    });
    col.addEventListener('drop', e => {
      e.preventDefault();
      col.classList.remove('drop-target', 'copy-target');
      const sourceDate = e.dataTransfer.getData(DAY_COPY_MIME);
      if (sourceDate) {
        copyDaySchedule(sourceDate, col.dataset.date);
        return;
      }
      const eventId = e.dataTransfer.getData('text/plain');
      if (e.dataTransfer.getData(EVENT_COPY_MIME) === '1') {
        copyEventToDate(eventId, col.dataset.date);
        return;
      }
      const events = UniDB.getEvents();
      const ev = events.find(x => x.id === eventId);
      if (!ev) return;
      const rect = col.getBoundingClientRect();
      const offsetY = e.clientY - rect.top;
      const minutes = HOUR_START * 60 + Math.max(0, Math.round(offsetY / SLOT_HEIGHT * 60 / 30) * 30);
      const rawDuration = timeToMinutes(ev.end) - timeToMinutes(ev.start);
      const maxEnd = Math.min(HOUR_END * 60, 23 * 60 + 59);
      const maxSpan = maxEnd - HOUR_START * 60;
      const duration = Math.max(30, Math.min(rawDuration > 0 ? rawDuration : 60, maxSpan));
      ev.date = col.dataset.date;
      if (col.closest('.allday-days')) {
        ev.allDay = true;
      } else if (col.closest('.days-area')) {
        ev.allDay = false;
        const clampedStart = Math.max(HOUR_START * 60, Math.min(minutes, maxEnd - duration));
        ev.start = minutesToTime(clampedStart);
        ev.end = minutesToTime(Math.min(maxEnd, clampedStart + duration));
      }
      UniDB.setEvents(events);
      toast('Đã di chuyển sự kiện "' + ev.title + '" đến ' + fmtDateVi(ev.date) + ' ' + (ev.allDay ? '' : ev.start) + '.');
    });
  });
}

/* ---------- 9. MODAL SỰ KIỆN: TẠO / SỬA / XÓA / SAO CHÉP ---------- */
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

function syncAllDayInputs() {
  const allDay = document.getElementById('eventAllDay').checked;
  const startEl = document.getElementById('eventStart');
  const endEl = document.getElementById('eventEnd');
  startEl.disabled = allDay;
  endEl.disabled = allDay;
  startEl.required = !allDay;
  endEl.required = !allDay;
}

function openEventModal(eventId, dateStr, startStr, endStr) {
  const form = document.getElementById('eventForm');
  form.reset();
  document.getElementById('eventId').value = '';
  document.getElementById('eventModalTitle').textContent = 'Tạo sự kiện';
  document.getElementById('eventDeleteBtn').style.display = 'none';
  document.getElementById('eventDate').value = dateStr || calState.anchor;
  document.getElementById('eventStart').value = startStr || '08:00';
  document.getElementById('eventEnd').value = endStr || '09:00';
  const recSelect = document.getElementById('eventRecurrence');
  recSelect.value = 'none';
  recSelect.disabled = false;
  if (recSelect.closest('.form-group')) recSelect.closest('.form-group').style.display = '';
  document.getElementById('customDaysBox').style.display = 'none';
  document.getElementById('recurrenceHint').style.display = 'none';
  selectedCustomDays = new Set();
  document.querySelectorAll('#customDays button').forEach(b => b.classList.remove('selected'));
  selectedEventColor = EVENT_COLORS[0];

  if (eventId) {
    const e = UniDB.getEvents().find(x => x.id === eventId);
    if (!e) return;
    document.getElementById('eventModalTitle').textContent = 'Chỉnh sửa sự kiện';
    document.getElementById('eventDeleteBtn').style.display = 'inline-flex';
    document.getElementById('eventId').value = e.id;
    document.getElementById('eventTitle').value = e.title;
    document.getElementById('eventDate').value = e.date;
    document.getElementById('eventType').value = e.type;
    document.getElementById('eventStart').value = e.start || '08:00';
    document.getElementById('eventEnd').value = e.end || '09:00';
    document.getElementById('eventAllDay').checked = !!e.allDay;
    document.getElementById('eventReminder').value = e.reminder || '15m';
    document.getElementById('eventLocation').value = e.location || '';
    document.getElementById('eventDesc').value = e.desc || '';
    selectedEventColor = safeColor(e.color, EVENT_COLORS[0]);
    recSelect.disabled = true;
    if (recSelect.closest('.form-group')) recSelect.closest('.form-group').style.display = 'none';
  }
  syncAllDayInputs();
  buildEventColors();
  showModal('eventModal');
}

/** Sinh các buổi lặp lại từ sự kiện gốc */
function expandRecurrence(base, mode, customDays) {
  const instances = [];
  const seriesId = uid();
  const baseDate = parseDateStr(base.date);
  if (mode === 'yearly') {
    for (let y = 0; y < 5; y++) {
      const targetYear = baseDate.getFullYear() + y;
      const targetMonth = baseDate.getMonth();
      const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
      const date = toDateStr(new Date(targetYear, targetMonth, Math.min(baseDate.getDate(), lastDay)));
      const inst = JSON.parse(JSON.stringify(base));
      inst.id = uid();
      inst.date = date;
      inst.seriesId = seriesId;
      instances.push(inst);
    }
    return instances;
  }
  for (let i = 0; i < RECURRENCE_WEEKS * 7; i++) {
    let date = null;
    if (mode === 'daily') date = addDaysStr(base.date, i);
    else if (mode === 'weekly') { if (i % 7 === 0) date = addDaysStr(base.date, i); }
    else if (mode === 'monthly') {
      const c = addDaysStr(base.date, i);
      const d = parseDateStr(c);
      const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      if (d.getDate() === Math.min(baseDate.getDate(), lastDay)) date = c;
    }
    else if (mode === 'custom') {
      const candidate = addDaysStr(base.date, i);
      if (customDays.has(parseDateStr(candidate).getDay())) date = candidate;
    }
    if (date) {
      const inst = JSON.parse(JSON.stringify(base));
      inst.id = uid();
      inst.date = date;
      inst.seriesId = seriesId;
      instances.push(inst);
    }
  }
  return instances;
}

function saveEvent() {
  const title = document.getElementById('eventTitle').value.trim();
  const date = document.getElementById('eventDate').value;
  const start = document.getElementById('eventStart').value;
  const end = document.getElementById('eventEnd').value;
  const allDay = document.getElementById('eventAllDay').checked;
  if (!title || !date) { toast('Vui lòng nhập tên sự kiện và ngày!', 'error'); return; }
  if (!allDay && (!start || !end)) { toast('Vui lòng chọn giờ bắt đầu và kết thúc!', 'error'); return; }
  if (!allDay && timeToMinutes(end) <= timeToMinutes(start)) { toast('Giờ kết thúc phải sau giờ bắt đầu!', 'error'); return; }

  const data = {
    title: title, date: date, start: start, end: end, allDay: allDay,
    type: document.getElementById('eventType').value,
    color: selectedEventColor,
    location: document.getElementById('eventLocation').value.trim(),
    desc: document.getElementById('eventDesc').value.trim(),
    reminder: document.getElementById('eventReminder').value
  };

  const events = UniDB.getEvents();
  const id = document.getElementById('eventId').value;
  const recurrence = document.getElementById('eventRecurrence').value;

  if (id) {
    const e = events.find(x => x.id === id);
    if (e) Object.assign(e, data);
    UniDB.setEvents(events);
    toast('Đã cập nhật sự kiện!');
  } else if (recurrence !== 'none') {
    if (recurrence === 'custom' && selectedCustomDays.size === 0) {
      toast('Hãy chọn ít nhất một thứ trong tuần để lặp lại!', 'error');
      return;
    }
    const base = Object.assign({ id: uid() }, data);
    const instances = expandRecurrence(base, recurrence, selectedCustomDays);
    UniDB.setEvents(events.concat(instances));
    toast('Yay! Đã tạo ' + instances.length + ' sự kiện lặp lại.');
  } else {
    events.push(Object.assign({ id: uid() }, data));
    UniDB.setEvents(events);
    toast('Yay! Đã tạo sự kiện mới.');
  }
  hideModal('eventModal');
}

function deleteEvent(id) {
  if (!confirm('Xóa sự kiện này?')) return;
  UniDB.setEvents(UniDB.getEvents().filter(e => e.id !== id));
  hideModal('eventModal');
  hideModal('eventDetailModal');
  toast('Đã xóa sự kiện.');
}

function deleteEventSeries(seriesId) {
  const all = UniDB.getEvents();
  const count = all.filter(e => e.seriesId === seriesId).length;
  if (!count) return;
  if (!confirm('Xóa toàn bộ ' + count + ' buổi trong chuỗi sự kiện lặp này?')) return;
  UniDB.setEvents(all.filter(e => e.seriesId !== seriesId));
  hideModal('eventModal');
  hideModal('eventDetailModal');
  toast('Đã xóa toàn bộ ' + count + ' sự kiện trong chuỗi.');
}

function duplicateEvent(id) {
  const events = UniDB.getEvents();
  const e = events.find(x => x.id === id);
  if (!e) return;
  const copy = JSON.parse(JSON.stringify(e));
  copy.id = uid();
  copy.date = addDaysStr(e.date, 7);
  copy.title = e.title + ' (bản sao)';
  delete copy.seriesId;
  events.push(copy);
  UniDB.setEvents(events);
  hideModal('eventDetailModal');
  toast('Đã sao chép sự kiện (dời sang tuần sau).');
}

/* ---------- 10. CHI TIẾT SỰ KIỆN ---------- */
function showEventDetail(id) {
  const e = UniDB.getEvents().find(x => x.id === id);
  if (!e) return;
  detailEventId = id;
  const info = EVENT_TYPES[e.type] || EVENT_TYPES.study;
  const reminderNames = { none: 'Không nhắc', '5m': 'Trước 5 phút', '15m': 'Trước 15 phút', '30m': 'Trước 30 phút', '1h': 'Trước 1 giờ', '1d': 'Trước 1 ngày' };
  document.getElementById('eventDetailBody').innerHTML =
    '<div class="event-detail-hero" style="background:' + safeColor(e.color, EVENT_COLORS[0]) + '">' +
      '<h4>' + info.icon + ' ' + escapeHtml(e.title) + '</h4>' +
      '<p>' + fmtDateFull(e.date) + (e.allDay ? ' • Cả ngày' : ' • ' + escapeHtml(e.start || '') + ' – ' + escapeHtml(e.end || '')) + '</p></div>' +
    '<div class="detail-row"><span class="dr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg></span><span class="dr-label">Loại</span><span class="dr-value">' + info.name + '</span></div>' +
    '<div class="detail-row"><span class="dr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span><span class="dr-label">Địa điểm</span><span class="dr-value">' + escapeHtml(e.location || '—') + '</span></div>' +
    '<div class="detail-row"><span class="dr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span><span class="dr-label">Nhắc nhở</span><span class="dr-value">' + (reminderNames[e.reminder] || '—') + '</span></div>' +
    '<div class="detail-row"><span class="dr-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg></span><span class="dr-label">Mô tả</span><span class="dr-value">' + escapeHtml(e.desc || '—') + '</span></div>' +
    (function () {
      if (!e.seriesId) return '';
      const seriesCount = UniDB.getEvents().filter(x => x.seriesId === e.seriesId).length;
      if (seriesCount <= 1) return '';
      return '<div class="detail-row" style="align-items:center;justify-content:space-between;gap:10px">' +
        '<span class="text-soft" style="font-size:.86rem">Chuỗi lặp: <b>' + seriesCount + ' buổi</b></span>' +
        '<button type="button" class="btn btn-sm btn-ghost" id="deleteSeriesBtn" style="color:var(--danger);border-color:var(--danger)">Xóa cả chuỗi (' + seriesCount + ')</button>' +
      '</div>';
    })();
  const delSeriesBtn = document.getElementById('deleteSeriesBtn');
  if (delSeriesBtn && e.seriesId) {
    delSeriesBtn.addEventListener('click', () => deleteEventSeries(e.seriesId));
  }
  showModal('eventDetailModal');
}

/* ---------- 11. IMPORT / EXPORT EXCEL ---------- */
function handleExport() {
  if (!window.ExcelIO) { toast('Không tải được module Excel.', 'error'); return; }
  ExcelIO.exportEvents(UniDB.getEvents());
  ExcelIO.exportTasks(UniDB.getTasks());
}

function handleImportFile(file) {
  if (!window.ExcelIO) { toast('Không tải được module Excel.', 'error'); return; }
  ExcelIO.importEvents(file).then(result => {
    pendingImport = result;
    const { rows, errors } = result;
    const validCount = rows.filter(r => r.valid && !r.duplicate).length;
    const dupCount = rows.filter(r => r.duplicate).length;
    document.getElementById('importSummary').innerHTML =
      '<p style="font-size:14px;">Tìm thấy <b>' + rows.length + '</b> dòng — <b class="text-income">' + validCount + ' hợp lệ</b>' +
      (dupCount ? ', <b style="color:var(--warning)">' + dupCount + ' trùng lặp</b>' : '') +
      (errors.length ? ', <b class="text-expense">' + errors.length + ' lỗi</b>' : '') + '.</p>' +
      (errors.length ? '<p class="form-hint" style="color:var(--danger)">' + errors.slice(0, 3).map(escapeHtml).join('<br>') + '</p>' : '');
    document.getElementById('importTable').innerHTML =
      '<thead><tr><th>Tên sự kiện</th><th>Ngày</th><th>Bắt đầu</th><th>Kết thúc</th><th>Địa điểm</th><th>Trạng thái</th></tr></thead><tbody>' +
      rows.slice(0, 50).map(r => {
        const cls = !r.valid ? 'row-error' : r.duplicate ? 'row-dup' : '';
        const status = !r.valid ? '❌ ' + escapeHtml(r.error || 'Lỗi') : r.duplicate ? 'Trùng lặp' : 'Hợp lệ';
        return '<tr class="' + cls + '"><td>' + escapeHtml(r.title || '') + '</td><td>' + fmtDateVi(r.date || '') + '</td>' +
          '<td>' + escapeHtml(r.start || '') + '</td><td>' + escapeHtml(r.end || '') + '</td><td>' + escapeHtml(r.location || '') + '</td><td>' + status + '</td></tr>';
      }).join('') + '</tbody>';
    showModal('importModal');
  }).catch(err => toast('Lỗi đọc file: ' + err.message, 'error'));
}

function confirmImport() {
  if (!pendingImport) return;
  const toImport = pendingImport.rows.filter(r => r.valid && !r.duplicate);
  if (!toImport.length) { toast('Không có dòng hợp lệ nào để import!', 'error'); return; }
  const events = UniDB.getEvents();
  toImport.forEach(r => events.push({
    id: uid(), title: r.title, date: r.date, start: r.start, end: r.end,
    allDay: r.allDay, type: r.type, color: r.color,
    location: r.location, desc: r.desc, reminder: '15m'
  }));
  UniDB.setEvents(events);
  pendingImport = null;
  hideModal('importModal');
  toast('Yay! Đã import ' + toImport.length + ' sự kiện thành công.');
}

/* ---------- 12. ĐIỀU HƯỚNG & PHÍM TẮT ---------- */
function navigate(direction) {
  const d = parseDateStr(calState.anchor);
  if (calState.view === 'day') d.setDate(d.getDate() + direction);
  else if (calState.view === 'week') d.setDate(d.getDate() + direction * 7);
  else if (calState.view === 'month') d.setMonth(d.getMonth() + direction, 1);
  else d.setDate(d.getDate() + direction * 7);
  calState.anchor = toDateStr(d);
  calState.miniMonth = calState.anchor;
  renderCalendar();
}

function initKeyboardShortcuts() {
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Bỏ qua khi đang gõ trong ô nhập liệu
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    if (document.querySelector('.modal-overlay.open')) return;
    const key = e.key.toLowerCase();
    if (key === 'n') openEventModal();
    else if (key === 't') { calState.anchor = todayStr(); calState.miniMonth = todayStr(); renderCalendar(); }
    else if (key === 'd') { calState.view = 'day'; renderCalendar(); }
    else if (key === 'w') { calState.view = 'week'; renderCalendar(); }
    else if (key === 'm') { calState.view = 'month'; renderCalendar(); }
  });
}

/* ---------- 13. KHỞI TẠO TRANG ---------- */
document.addEventListener('DOMContentLoaded', function () {
  if (window.innerWidth <= 640) calState.view = 'day';
  calState.miniMonth = calState.anchor;
  renderCalendar();

  // Modal sao chép lịch ngày (thân thiện với màn hình cảm ứng & người lớn tuổi)
  const copyDayBtn = document.getElementById('copyDayBtn');
  const copyDayForm = document.getElementById('copyDayForm');
  if (copyDayBtn && copyDayForm) {
    copyDayBtn.addEventListener('click', () => {
      document.getElementById('copySourceDate').value = calState.anchor;
      document.getElementById('copyTargetDate').value = addDaysStr(calState.anchor, 1);
      showModal('copyDayModal');
    });
    copyDayForm.addEventListener('submit', e => {
      e.preventDefault();
      const src = document.getElementById('copySourceDate').value;
      const dst = document.getElementById('copyTargetDate').value;
      if (!src || !dst) return;
      if (src === dst) { toast('Ngày đích phải khác ngày nguồn!', 'error'); return; }
      copyDaySchedule(src, dst);
      hideModal('copyDayModal');
    });
  }
  initKeyboardShortcuts();

  window.addEventListener('unispace:change', renderCalendar);
  window.setInterval(() => {
    if (calState.view === 'day' || calState.view === 'week') renderCalendar();
  }, 60_000);

  const calCard = document.querySelector('.cal-card');
  if (calCard) {
    calCard.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (calCard.scrollHeight <= calCard.clientHeight) return;
      const atTop = calCard.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = calCard.scrollTop + calCard.clientHeight >= calCard.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) return;
      e.preventDefault();
      calCard.scrollTop += e.deltaY;
    }, { passive: false });
  }

  // Toolbar
  document.getElementById('todayBtn').addEventListener('click', () => {
    calState.anchor = todayStr(); calState.miniMonth = todayStr(); renderCalendar();
  });
  document.getElementById('prevBtn').addEventListener('click', () => navigate(-1));
  document.getElementById('nextBtn').addEventListener('click', () => navigate(1));
  document.querySelectorAll('#viewSwitch button').forEach(b => b.addEventListener('click', () => {
    calState.view = b.dataset.view;
    renderCalendar();
  }));
  document.getElementById('calSearch').addEventListener('input', e => {
    calState.search = e.target.value.trim();
    renderCalendar();
  });

  // Mini calendar
  document.getElementById('miniPrev').addEventListener('click', () => {
    const d = parseDateStr(calState.miniMonth || calState.anchor);
    d.setMonth(d.getMonth() - 1, 1);
    calState.miniMonth = toDateStr(d);
    renderMiniCalendar();
  });
  document.getElementById('miniNext').addEventListener('click', () => {
    const d = parseDateStr(calState.miniMonth || calState.anchor);
    d.setMonth(d.getMonth() + 1, 1);
    calState.miniMonth = toDateStr(d);
    renderMiniCalendar();
  });

  // Tạo sự kiện
  document.getElementById('createBtn').addEventListener('click', () => openEventModal());
  document.getElementById('eventSaveBtn').addEventListener('click', saveEvent);
  document.getElementById('eventForm').addEventListener('submit', e => { e.preventDefault(); saveEvent(); });
  document.getElementById('eventDeleteBtn').addEventListener('click', () => {
    if (document.getElementById('eventId').value) deleteEvent(document.getElementById('eventId').value);
  });
  document.getElementById('eventAllDay').addEventListener('change', syncAllDayInputs);
  document.getElementById('eventRecurrence').addEventListener('change', e => {
    const val = e.target.value;
    document.getElementById('customDaysBox').style.display = val === 'custom' ? 'block' : 'none';
    document.getElementById('recurrenceHint').style.display = val !== 'none' ? 'block' : 'none';
  });
  document.querySelectorAll('#customDays button').forEach(btn => btn.addEventListener('click', () => {
    const day = Number(btn.dataset.day);
    if (selectedCustomDays.has(day)) selectedCustomDays.delete(day);
    else selectedCustomDays.add(day);
    btn.classList.toggle('selected');
  }));

  // Chi tiết sự kiện
  document.getElementById('eventEditBtn').addEventListener('click', () => {
    hideModal('eventDetailModal');
    if (detailEventId) openEventModal(detailEventId);
  });
  document.getElementById('eventCopyBtn').addEventListener('click', () => {
    if (detailEventId) duplicateEvent(detailEventId);
  });
  document.getElementById('eventDetailDeleteBtn').addEventListener('click', () => {
    if (detailEventId) deleteEvent(detailEventId);
  });

  // Task Manager
  document.getElementById('addTaskBtn').addEventListener('click', () => openTaskModal());
  document.getElementById('taskSaveBtn').addEventListener('click', saveTask);
  document.getElementById('taskForm').addEventListener('submit', e => { e.preventDefault(); saveTask(); });

  // Excel
  document.getElementById('exportBtn').addEventListener('click', handleExport);
  document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
  document.getElementById('importFile').addEventListener('change', e => {
    if (e.target.files[0]) handleImportFile(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('importConfirmBtn').addEventListener('click', confirmImport);
});
