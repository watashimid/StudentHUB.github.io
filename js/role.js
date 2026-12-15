'use strict';
/* Vai trò người dùng: 'work' (mặc định) hoặc 'student' */
const ROLE_KEY = 'unispace_role';
const getRole = () => safeStorageGet(ROLE_KEY, 'work') === 'student' ? 'student' : 'work';

function seedStudentData() {
  const today = todayStr();

  /* --- 8.1 Danh mục mặc định --- */
  const categories = [
    { id: 'c_food',       name: 'Ăn uống',        type: 'expense', color: '#D97368', icon: '🍜' },
    { id: 'c_study',      name: 'Học tập',        type: 'expense', color: '#5F6FDB', icon: '📚' },
    { id: 'c_shopping',   name: 'Mua sắm',        type: 'expense', color: '#C08A5E', icon: '🛍️' },
    { id: 'c_transport',  name: 'Di chuyển',      type: 'expense', color: '#6B9BD8', icon: '🛵' },
    { id: 'c_living',     name: 'Sinh hoạt phí',  type: 'expense', color: '#5FA88A', icon: '🏠' },
    { id: 'c_entertain',  name: 'Giải trí',       type: 'expense', color: '#B77A9A', icon: '🎮' },
    { id: 'c_health',     name: 'Sức khỏe',       type: 'expense', color: '#5C9C92', icon: '💊' },
    { id: 'c_bills',      name: 'Hóa đơn',        type: 'expense', color: '#D9A441', icon: '🧾' },
    { id: 'c_other_exp',  name: 'Khác',           type: 'expense', color: '#A3A7C0', icon: '📦' },
    { id: 'c_family',     name: 'Tiền gia đình',  type: 'income',  color: '#5FA88A', icon: '👨‍👩‍👧' },
    { id: 'c_salary',     name: 'Lương',          type: 'income',  color: '#5F6FDB', icon: '💼' },
    { id: 'c_parttime',   name: 'Làm thêm',       type: 'income',  color: '#C97C8A', icon: '☕' },
    { id: 'c_scholarship',name: 'Học bổng',       type: 'income',  color: '#D9A441', icon: '🎓' },
    { id: 'c_bonus',      name: 'Thưởng',         type: 'income',  color: '#C07A63', icon: '🎁' },
    { id: 'c_other_inc',  name: 'Khác',           type: 'income',  color: '#A3A7C0', icon: '📦' }
  ];

  /* --- 8.2 Giao dịch demo (ngày tính tương đối với hôm nay) --- */
  const firstOfMonth = today.slice(0, 8) + '01'; // Ngày 1 của tháng hiện tại
  function tx(name, amount, type, categoryId, daysAgo, wallet, note, tags) {
    return {
      id: uid(), name: name, amount: amount, type: type,
      date: addDaysStr(today, -daysAgo), categoryId: categoryId,
      wallet: wallet || 'Ví tiền mặt', note: note || '', tags: tags || []
    };
  }
  function txOn(name, amount, type, categoryId, dateStr, wallet, note, tags) {
    return {
      id: uid(), name: name, amount: amount, type: type,
      date: dateStr, categoryId: categoryId,
      wallet: wallet || 'Ví tiền mặt', note: note || '', tags: tags || []
    };
  }
  const transactions = [
    txOn('Học bổng học kỳ', 5000000, 'income', 'c_scholarship', firstOfMonth, 'MBbank', 'Học bổng khuyến khích học tập', ['học bổng']),
    txOn('Tiền gia đình gửi', 3000000, 'income', 'c_family', firstOfMonth, 'MBbank', 'Mẹ gửi tiền sinh hoạt', ['gia đình']),
    tx('Tiền làm thêm', 2000000, 'income', 'c_parttime', 1, 'Ví MoMo', 'Lương làm thêm tháng này', ['làm thêm']),
    tx('Thưởng làm thêm', 300000, 'income', 'c_bonus', 0, 'Ví MoMo', 'Thưởng doanh số', ['làm thêm']),
    tx('Ăn sáng', 25000, 'expense', 'c_food', 0, 'Ví tiền mặt', 'Phở bò buổi sáng', ['ăn sáng']),
    tx('Ăn trưa', 35000, 'expense', 'c_food', 0, 'Ví tiền mặt', 'Cơm văn phòng', []),
    tx('Mua tài liệu', 120000, 'expense', 'c_study', 1, 'MBbank', 'Giáo trình Thiết kế Web', ['học tập']),
    tx('Cà phê với bạn', 29000, 'expense', 'c_food', 1, 'Ví MoMo', 'Trà sữa trân châu', ['bạn bè']),
    tx('Đi chơi', 150000, 'expense', 'c_entertain', 2, 'Ví tiền mặt', 'Xem phim + ăn tối', ['bạn bè']),
    tx('Xăng xe', 50000, 'expense', 'c_transport', 3, 'Ví tiền mặt', 'Đổ đầy bình', []),
    tx('Mua sách lập trình', 180000, 'expense', 'c_study', 4, 'MBbank', 'Sách JavaScript nâng cao', ['học tập']),
    tx('Tiền điện nước', 320000, 'expense', 'c_bills', 6, 'MBbank', 'Hóa đơn tháng trước', ['sinh hoạt']),
    tx('Xem phim', 90000, 'expense', 'c_entertain', 7, 'Ví MoMo', 'Phim cuối tuần', ['bạn bè']),
    tx('Ăn tối cùng lớp', 120000, 'expense', 'c_food', 8, 'Ví tiền mặt', 'Chia tiền nhóm', ['bạn bè']),
    tx('Mua đồ dùng học tập', 85000, 'expense', 'c_shopping', 9, 'MBbank', 'Bút, sổ, balo', ['học tập']),
    tx('Khám răng', 250000, 'expense', 'c_health', 11, 'MBbank', 'Cạo vôi răng định kỳ', ['sức khỏe']),
    tx('Mua áo thun', 199000, 'expense', 'c_shopping', 13, 'Ví MoMo', 'Áo thun mới', []),
    tx('Ăn sáng', 20000, 'expense', 'c_food', 14, 'Ví tiền mặt', '', [])
  ];

  /* --- 8.3 Lịch học demo: sinh các buổi học hằng tuần --- */
  const classDefs = [
    { title: 'Web Design',     weekday: 1, start: '07:00', end: '10:00', type: 'study', color: '#5F6FDB', location: 'Phòng B2-305', desc: 'Học lý thuyết + thực hành' },
    { title: 'Môn ABC',        weekday: 2, start: '13:00', end: '16:00', type: 'study', color: '#5FA88A', location: 'Phòng A1-102', desc: 'Môn chuyên ngành' },
    { title: 'Môn XYZ',        weekday: 3, start: '09:00', end: '11:00', type: 'study', color: '#C97C8A', location: 'Phòng C3-201', desc: 'Môn cơ sở' },
    { title: 'Môn DEF',        weekday: 4, start: '13:00', end: '15:00', type: 'study', color: '#6B9BD8', location: 'Phòng A2-204', desc: 'Môn tự chọn' },
    { title: 'Lab Web Design', weekday: 5, start: '09:00', end: '11:00', type: 'study', color: '#C07A63', location: 'Phòng Lab 1', desc: 'Thực hành nhóm' }
  ];
  const events = [];
  // Sinh buổi học từ 2 tuần trước đến 10 tuần sau
  const thisMonday = addDaysStr(today, -((parseDateStr(today).getDay() + 6) % 7));
  for (let week = -2; week <= 10; week++) {
    classDefs.forEach(function (cls) {
      const date = addDaysStr(thisMonday, week * 7 + (cls.weekday - 1));
      events.push({
        id: uid(), title: cls.title, date: date, start: cls.start, end: cls.end,
        type: cls.type, color: cls.color, location: cls.location, desc: cls.desc,
        allDay: false, reminder: '15m', seriesId: 'series_' + cls.title
      });
    });
  }
  // Thêm vài sự kiện một lần
  events.push(
    { id: uid(), title: 'Nộp báo cáo đồ án', date: addDaysStr(today, 3), start: '22:00', end: '23:00', type: 'deadline', color: '#C07A63', location: 'Nộp online', desc: 'Báo cáo giai đoạn 1', allDay: false, reminder: '1d' },
    { id: uid(), title: 'Họp nhóm đồ án', date: addDaysStr(today, 2), start: '14:00', end: '16:00', type: 'group', color: '#D9A441', location: 'Thư viện', desc: 'Chia việc làm slide', allDay: false, reminder: '30m' },
    { id: uid(), title: 'Làm thêm tại quán cà phê', date: addDaysStr(today, 1), start: '18:00', end: '22:00', type: 'work', color: '#5C9C92', location: 'Quán cà phê gần trường', desc: 'Ca tối', allDay: false, reminder: '1h' },
    { id: uid(), title: 'Khám sức khỏe định kỳ', date: addDaysStr(today, 5), start: '09:00', end: '10:00', type: 'personal', color: '#B77A9A', location: 'Trạm y tế trường', desc: 'Mang theo thẻ BHYT', allDay: false, reminder: '1d' },
    { id: uid(), title: 'Sinh nhật bạn thân', date: addDaysStr(today, 7), start: '19:00', end: '21:00', type: 'fun', color: '#C97C8A', location: 'Quán nướng', desc: 'Đặt bàn trước', allDay: false, reminder: '1d' }
  );

  /* --- 8.4 Công việc demo --- */
  const tasks = [
    { id: uid(), title: 'Hoàn thành bài tập Web Design', deadline: addDaysStr(today, 2), priority: 'high', done: false, subject: 'Web Design' },
    { id: uid(), title: 'Nộp báo cáo đồ án nhóm', deadline: addDaysStr(today, 3), priority: 'high', done: false, subject: 'Đồ án' },
    { id: uid(), title: 'Ôn thi Môn ABC', deadline: addDaysStr(today, 4), priority: 'medium', done: false, subject: 'Môn ABC' },
    { id: uid(), title: 'Chuẩn bị slide thuyết trình', deadline: addDaysStr(today, 6), priority: 'medium', done: false, subject: 'Môn DEF' },
    { id: uid(), title: 'Đọc chương 5 sách XYZ', deadline: addDaysStr(today, -1), priority: 'low', done: true, subject: 'Môn XYZ' },
    { id: uid(), title: 'Đăng ký môn học kỳ sau', deadline: addDaysStr(today, 8), priority: 'low', done: false, subject: 'Học vụ' }
  ];

  /* --- 8.5 Ngân sách tháng hiện tại --- */
  const thisMonth = monthStrOf(today);
  const budgets = [
    { id: uid(), month: thisMonth, categoryId: 'c_food', limit: 1500000 },
    { id: uid(), month: thisMonth, categoryId: 'c_study', limit: 800000 },
    { id: uid(), month: thisMonth, categoryId: 'c_entertain', limit: 600000 },
    { id: uid(), month: thisMonth, categoryId: 'c_shopping', limit: 1000000 }
  ];

  /* --- 8.6 Nhóm chia tiền demo --- */
  const groups = [{
    id: uid(), name: 'Nhóm đồ án Web',
    members: ['Khách', 'Minh Anh', 'Tuấn Kiệt', 'Phương Linh'],
    expenses: [
      { id: uid(), title: 'Mua domain & hosting', amount: 500000, payer: 'Khách', splitMode: 'equal', shares: { 'Khách': 125000, 'Minh Anh': 125000, 'Tuấn Kiệt': 125000, 'Phương Linh': 125000 }, date: addDaysStr(today, -2) },
      { id: uid(), title: 'In ấn poster', amount: 200000, payer: 'Minh Anh', splitMode: 'equal', shares: { 'Khách': 50000, 'Minh Anh': 50000, 'Tuấn Kiệt': 50000, 'Phương Linh': 50000 }, date: addDaysStr(today, -1) }
    ]
  }];

  /* --- 8.7 Ghi chú demo --- */
  const notes = [
    { id: uid(), title: 'Ý tưởng đồ án', content: 'Thêm tính năng nhắc deadline qua toast. Làm phần thống kê chi tiêu theo tuần cho đẹp.', color: '#FFE9F1', createdAt: addDaysStr(today, -2) },
    { id: uid(), title: 'Công thức cần nhớ', content: 'k = 1.000đ, tr = 1.000.000đ. UniBot hiểu: "Ăn trưa 35k #ăn uống".', color: '#EFEAFF', createdAt: addDaysStr(today, -5) }
  ];

  /* --- Lưu tất cả vào localStorage --- */
  UniDB.setTransactions(transactions, true);
  UniDB.setCategories(categories, true);
  UniDB.setBudgets(budgets, true);
  UniDB.setEvents(events, true);
  UniDB.setTasks(tasks, true);
  UniDB.setGroups(groups, true);
  UniDB.setNotes(notes, true);
  UniDB.setWallets(DEFAULT_WALLETS, true);
  UniDB.setDefaultWallet(DEFAULT_WALLETS[0], true);
  safeStorageSet(DB_KEYS.user, JSON.stringify(DEMO_USER));
  safeStorageSet(DB_KEYS.seeded, '1');
  window.dispatchEvent(new Event('unispace:change'));
}

const seedWorkData = seedDemoData;
seedDemoData = () => { getRole() === 'student' ? seedStudentData() : seedWorkData(); rememberSeed(); };

/* Chỉ thay dữ liệu mẫu khi người dùng chưa sửa gì */
function dataStamp() {
  const s = ['transactions', 'events', 'tasks', 'notes', 'groups', 'budgets', 'categories'].map(k => safeStorageGet(DB_KEYS[k], '')).join('|');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return String(h);
}
function rememberSeed() { safeStorageSet('unispace_seed_stamp', dataStamp()); }
if (!safeStorageGet('unispace_user_name', null) && !safeStorageGet('unispace_seed_stamp', null)) rememberSeed();

function setRole(role) {
  if (role === getRole()) return false;
  const untouched = safeStorageGet('unispace_seed_stamp', null) === dataStamp();
  safeStorageSet(ROLE_KEY, role);
  if (untouched) seedDemoData();
  return true;
}

/* Đổi chữ giao diện cho sinh viên (chữ gốc trong code là giọng người đi làm) */
const EXACT = {
  'cuộc hẹn hôm nay': 'buổi học hôm nay',
  'Tổng quan công việc': 'Tổng quan học tập',
  'Cuộc hẹn tiếp theo': 'Môn học tiếp theo',
  'Lịch hẹn hôm nay': 'Lịch học hôm nay',
  'Hôm nay không có lịch họp': 'Hôm nay không có lịch học',
  'Tiến độ công việc': 'Tiến độ học tập',
  'Cuộc họp': 'Lịch học',
  'Việc cần nộp': 'Bài tập',
  'Lịch hẹn': 'Thi cử',
  'Dự án': 'Môn học',
  'Gắn với dự án': 'Gắn với môn học',
  'meetings today': 'classes today',
  'meeting today': 'class today',
  'Work Overview': 'Study Overview',
  'Next meeting': 'Next class',
  'No meetings today': 'No classes today',
  'Work progress': 'Study progress',
  'Meeting': 'Class',
  'Deliverable': 'Assignment',
  'Appointment': 'Exam',
  'Project': 'Subject'
};
const PARTS = [
  ['Cuộc họp, deadline', 'Lịch học, deadline'],
  ['Meetings, deadlines', 'Classes, deadlines'],
  ['chủ động mỗi ngày', 'sống chill không lo'],
  ['mai làm việc hiệu quả', 'mai dậy sớm học bài'],
  ['giữa các cuộc họp', 'giữa các buổi học'],
  ['không có lịch họp.', 'không có lịch học.'],
  ['No meetings today.', 'No classes today.'],
  ['Work Hub', 'Student Hub'],
  ['Your Work Life', 'Your Student Life']
];
const ROLE_SKIP_SELECTORS = '[data-i18n-ignore], .tx-name, .note-card h4, .note-card p, .todo-title, .task-title, .ce-title, .ai-title, .up-name, .nc-name, .tc-name, .ge-title';

function shouldSkipRoleNode(textNode) {
  const parent = textNode && textNode.parentElement;
  if (!parent) return false;
  if (/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/i.test(parent.tagName)) return true;
  return Boolean(parent.closest(ROLE_SKIP_SELECTORS));
}

function studentText(node) {
  if (!node || node.nodeType !== 3 || shouldSkipRoleNode(node)) return;
  const old = node.nodeValue;
  const t = old.trim();
  if (!t) return;
  let next = Object.prototype.hasOwnProperty.call(EXACT, t) ? old.replace(t, EXACT[t]) : old;
  PARTS.forEach(([a, b]) => { next = next.replace(a, b); });
  if (next !== old) node.nodeValue = next;
}

const PLACEHOLDER_PARTS = [
  ['Họp ABC, Họp nhóm...', 'Web Design, Họp nhóm...'],
  ['Chuẩn bị tài liệu họp', 'Hoàn thành bài tập Web Design']
];

function studentAttr(el) {
  if (!el || el.nodeType !== 1) return;
  const ph = el.getAttribute && el.getAttribute('placeholder');
  if (!ph) return;
  let next = ph;
  PLACEHOLDER_PARTS.forEach(([a, b]) => { next = next.replace(a, b); });
  PARTS.forEach(([a, b]) => { next = next.replace(a, b); });
  if (next !== ph) el.setAttribute('placeholder', next);
}

function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) return studentText(root);
  if (root.nodeType !== 1) return;
  studentAttr(root);
  if (root.querySelectorAll) root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(studentAttr);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) studentText(w.currentNode);
}

function applyStudentTitle() {
  if (getRole() !== 'student') return;
  let title = document.title;
  PARTS.forEach(([a, b]) => { title = title.replace(a, b); });
  if (title !== document.title) document.title = title;
}

document.addEventListener('DOMContentLoaded', () => {
  if (getRole() !== 'student') return;
  applyStudentTitle();
  walk(document.body);
  new MutationObserver(list => list.forEach(m => m.type === 'characterData' ? studentText(m.target) : m.addedNodes.forEach(walk)))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener('unispace:languagechange', () => {
    applyStudentTitle();
    walk(document.body);
  });
});
