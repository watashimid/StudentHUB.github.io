'use strict';

/* ---------- 1. DANH SÁCH 4 THEME (đạt chuẩn tương phản WCAG AA) ---------- */
const THEMES = [
  { id: 'light', name: 'Light Mode',              desc: 'Sáng, trung tính, tối giản, dễ đọc',       bg: '#f5f5f5', card: '#ffffff', color: '#171717', accent: '#525252' },
  { id: 'dark',  name: 'Dark Mode',               desc: 'Tối giản, dịu mắt khi làm việc ban đêm',   bg: '#101010', card: '#1a1a1a', color: '#f2f2f2', accent: '#a3a3a3' },
  { id: 'latte', name: 'Pastel Coffee Latte',     desc: 'Kem sữa, caramel ấm áp, thư giãn',         bg: '#FAF5EC', card: '#FFFDF8', color: '#8A613A', accent: '#9A673F' },
  { id: 'monet', name: 'Monet — Sunflower Field', desc: 'Xanh lá tự nhiên, hài hòa, dễ chịu',       bg: '#F3F7EE', card: '#FFFFFF', color: '#4A7C4A', accent: '#946E12' }
];

const FONT_SCALES = [
  { value: '90',  label: 'A−' },
  { value: '100', label: '100%' },
  { value: '112', label: 'A+' },
  { value: '125', label: 'A++' }
];

/* ---------- 2. ÁP DỤNG THEME, CỠ CHỮ & TƯƠNG PHẢN CAO ---------- */
function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') || 'light';
}

function getCurrentFontScale() {
  const val = document.documentElement.getAttribute('data-font-scale') || safeStorageGet('unispace_font_scale', '100');
  return FONT_SCALES.some(s => s.value === String(val)) ? String(val) : '100';
}

function getCurrentContrast() {
  const val = document.documentElement.getAttribute('data-contrast') || safeStorageGet('unispace_contrast', 'normal');
  return val === 'high' ? 'high' : 'normal';
}

function syncA11yControls() {
  const scale = getCurrentFontScale();
  const high = getCurrentContrast() === 'high';
  const role = typeof getRole === 'function' ? getRole() : 'work';

  document.querySelectorAll('[data-font-scale-btn]').forEach(btn => {
    const active = btn.dataset.fontScaleBtn === scale;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-contrast-toggle]').forEach(chk => {
    chk.checked = high;
  });
  document.querySelectorAll('[data-role-btn]').forEach(btn => {
    const active = btn.dataset.roleBtn === role;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function applyTheme(themeId, silent) {
  const valid = THEMES.some(t => t.id === themeId);
  const id = valid ? themeId : 'light';
  document.documentElement.setAttribute('data-theme', id);
  try { localStorage.setItem(DB_KEYS.theme, id); } catch (e) { /* bỏ qua nếu trình duyệt chặn */ }
  document.querySelectorAll('.theme-card').forEach(card => {
    card.classList.toggle('active', card.dataset.theme === id);
    const check = card.querySelector('.theme-check');
    if (check) check.textContent = card.dataset.theme === id ? '✓' : '';
  });
  if (!silent) {
    const theme = THEMES.find(t => t.id === id);
    toast('Đã chuyển sang theme: ' + theme.name, 'info');
  }
  window.dispatchEvent(new Event('unispace:themechange'));
}

function applyFontScale(scale, silent) {
  const valid = FONT_SCALES.some(s => s.value === String(scale)) ? String(scale) : '100';
  document.documentElement.setAttribute('data-font-scale', valid);
  safeStorageSet('unispace_font_scale', valid);
  syncA11yControls();
  if (!silent) {
    const labelMap = { '90': 'Nhỏ (90%)', '100': 'Mặc định (100%)', '112': 'Lớn (112%)', '125': 'Rất lớn (125%)' };
    toast('Đã đổi cỡ chữ: ' + (labelMap[valid] || valid + '%'), 'info');
  }
}

function applyContrast(mode, silent) {
  const high = mode === 'high';
  if (high) document.documentElement.setAttribute('data-contrast', 'high');
  else document.documentElement.removeAttribute('data-contrast');
  safeStorageSet('unispace_contrast', high ? 'high' : 'normal');
  syncA11yControls();
  if (!silent) {
    toast(high ? 'Đã bật chế độ tương phản cao.' : 'Đã tắt chế độ tương phản cao.', 'info');
  }
  window.dispatchEvent(new Event('unispace:themechange'));
}

window.applyFontScale = applyFontScale;
window.applyContrast = applyContrast;

function buildA11yMarkup(includeRole) {
  const fontButtons = FONT_SCALES.map(s =>
    '<button type="button" data-font-scale-btn="' + s.value + '" aria-pressed="false">' + s.label + '</button>'
  ).join('');
  const roleBlock = includeRole
    ? '<div class="a11y-group">' +
        '<span class="a11y-label">Vai trò</span>' +
        '<div class="a11y-seg cols-2">' +
          '<button type="button" data-role-btn="work" aria-pressed="false">Người đi làm</button>' +
          '<button type="button" data-role-btn="student" aria-pressed="false">Sinh viên</button>' +
        '</div>' +
      '</div>'
    : '';
  return (
    '<div class="a11y-group">' +
      '<span class="a11y-label">Cỡ chữ hiển thị</span>' +
      '<div class="a11y-seg">' + fontButtons + '</div>' +
    '</div>' +
    '<label class="a11y-toggle-row">' +
      '<span>Tương phản cao</span>' +
      '<span class="switch"><input type="checkbox" data-contrast-toggle><span class="slider"></span></span>' +
    '</label>' +
    roleBlock
  );
}

function bindA11yControls(root) {
  if (!root) return;
  root.querySelectorAll('[data-font-scale-btn]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      applyFontScale(btn.dataset.fontScaleBtn);
    });
  });
  root.querySelectorAll('[data-contrast-toggle]').forEach(chk => {
    chk.addEventListener('change', e => {
      e.stopPropagation();
      applyContrast(chk.checked ? 'high' : 'normal');
    });
  });
  root.querySelectorAll('[data-role-btn]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const targetRole = btn.dataset.roleBtn;
      if (typeof setRole === 'function' && setRole(targetRole)) {
        location.reload();
      }
    });
  });
}

/* ---------- 3. XÂY DỰNG THEME GALLERY (modal dùng chung) ---------- */
function buildThemeGallery() {
  if (document.getElementById('themeModal')) return;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'themeModal';
  overlay.innerHTML =
    '<div class="modal wide">' +
      '<div class="modal-header"><h3>Theme Gallery &amp; Hiển thị</h3>' +
        '<button class="modal-close" data-close aria-label="Đóng">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '</button></div>' +
      '<div class="modal-body">' +
        '<p class="text-soft" style="font-size:.9rem;margin-bottom:16px;">Chọn giao diện màu sắc, cỡ chữ và độ tương phản phù hợp nhất với mắt bạn — hệ thống sẽ tự động lưu lại.</p>' +
        '<div class="theme-grid">' +
          THEMES.map(t =>
            '<button class="theme-card" type="button" data-theme="' + t.id + '">' +
              '<span class="theme-check"></span>' +
              '<div class="theme-thumb" style="background:' + t.bg + '">' +
                '<div class="theme-thumb-bar">' +
                  '<span class="theme-swatch-dot" style="background:' + t.color + '"></span>' +
                  '<span class="theme-swatch-dot" style="background:' + t.accent + '"></span>' +
                  '<span class="theme-swatch-dot" style="background:' + t.card + '"></span>' +
                '</div>' +
                '<div class="theme-thumb-line" style="background:' + t.color + '"></div>' +
              '</div>' +
              '<h5>' + t.name + '</h5><p>' + t.desc + '</p>' +
            '</button>').join('') +
        '</div>' +
        '<div class="a11y-modal-section">' + buildA11yMarkup(true) + '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);

  overlay.querySelectorAll('.theme-card').forEach(card => {
    card.addEventListener('click', () => applyTheme(card.dataset.theme));
  });
  bindA11yControls(overlay);
}

/* ---------- 4. ĐỒNG BỘ TÀI KHOẢN & GẮN SỰ KIỆN CHO NAVBAR ---------- */
function syncNavbarAccount(nameOverride) {
  const saved = nameOverride != null ? nameOverride : safeStorageGet('unispace_user_name', '');
  const normalizedName = String(saved || '').trim() || 'Khách';
  const initials = normalizedName.split(/\s+/).filter(Boolean).slice(-2).map(part => part.charAt(0)).join('').toUpperCase();
  const accountName = document.getElementById('accountName');
  const avatar = document.getElementById('avatarBtn');
  if (accountName) accountName.textContent = normalizedName;
  if (avatar) {
    avatar.textContent = initials || 'K';
    avatar.title = (document.documentElement.lang === 'en' ? 'Account: ' : 'Tài khoản: ') + normalizedName;
  }
}
window.syncNavbarAccount = syncNavbarAccount;

function initThemeControls() {
  buildThemeGallery();
  syncNavbarAccount();
  document.addEventListener('unispace:languagechange', () => syncNavbarAccount());

  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', () => showModal('themeModal'));

  // Menu avatar: Đổi tên/đăng nhập + Theme Gallery + Cỡ chữ/Tương phản/Vai trò + Reset Demo Data
  const avatarBtn = document.getElementById('avatarBtn');
  const avatarMenu = document.getElementById('avatarMenu');
  if (avatarBtn && avatarMenu) {
    if (!avatarMenu.querySelector('.a11y-panel')) {
      const a11yBox = document.createElement('div');
      a11yBox.className = 'a11y-panel';
      a11yBox.innerHTML = buildA11yMarkup(true);
      avatarMenu.appendChild(a11yBox);
      bindA11yControls(a11yBox);
    }

    avatarBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      avatarMenu.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!avatarMenu.contains(e.target)) avatarMenu.classList.remove('open');
    });
    avatarMenu.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', function () {
        avatarMenu.classList.remove('open');
        if (btn.dataset.action === 'login') {
          if (typeof window.openLogin === 'function') window.openLogin();
          else window.location.href = 'index.html?login=1';
        }
        if (btn.dataset.action === 'theme') showModal('themeModal');
        if (btn.dataset.action === 'reset') {
          if (confirm('Khôi phục toàn bộ dữ liệu demo ban đầu? Dữ liệu hiện tại sẽ bị thay thế.')) resetDemoData();
        }
        if (btn.dataset.action === 'clear-all') {
          if (confirm('Xóa toàn bộ dữ liệu (giao dịch, ngân sách, lịch trình, công việc, nhóm chia tiền, ghi chú)?\nHành động này sẽ đưa web về trạng thái trống hoàn toàn.')) {
            if (typeof clearAllData === 'function') clearAllData();
            toast('Đã xóa toàn bộ dữ liệu. Bạn có thể bắt đầu nhập dữ liệu mới!');
          }
        }
      });
    });
  }

  // Nút hamburger cho mobile
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    const label = document.createElement('span');
    label.className = 'menu-label';
    label.textContent = 'Menu';
    hamburger.appendChild(label);
    hamburger.setAttribute('aria-label', 'Menu');
    hamburger.setAttribute('aria-expanded', 'false');
    const positionMenu = () => {
      const rect = hamburger.getBoundingClientRect();
      const menuWidth = Math.min(300, window.innerWidth - 24);
      const right = Math.max(12, window.innerWidth - rect.right);
      mobileMenu.style.position = 'fixed';
      mobileMenu.style.top = (rect.bottom + 6) + 'px';
      mobileMenu.style.right = right + 'px';
      mobileMenu.style.left = 'auto';
      mobileMenu.style.width = menuWidth + 'px';
    };
    const setMenu = open => {
      mobileMenu.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      if (open) positionMenu();
      else {
        mobileMenu.querySelectorAll('details').forEach(detail => { detail.open = false; });
        mobileMenu.style.removeProperty('position');
        mobileMenu.style.removeProperty('top');
        mobileMenu.style.removeProperty('right');
        mobileMenu.style.removeProperty('left');
        mobileMenu.style.removeProperty('width');
      }
    };
    hamburger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    document.addEventListener('click', e => { if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (mobileMenu.classList.contains('open')) positionMenu(); });
    window.addEventListener('scroll', () => { if (mobileMenu.classList.contains('open')) positionMenu(); }, true);

    mobileMenu.querySelectorAll('[data-qa]').forEach(item => item.addEventListener('click', () => {
      const action = item.dataset.qa;
      setMenu(false);

      if (action === 'transaction' && typeof window.openTxModal === 'function') {
        window.openTxModal();
      } else if (action === 'schedule' && typeof window.openEventModal === 'function') {
        window.openEventModal();
      } else if (action === 'task' && typeof window.openTaskModal === 'function') {
        window.openTaskModal();
      } else if (action === 'note' && typeof window.openNoteModal === 'function') {
        window.openNoteModal();
      } else if (action === 'group') {
        window.location.href = 'expense.html#group';
      } else {
        window.location.href = 'index.html?quick=' + encodeURIComponent(action);
      }
    }));
  }

  // Nút mở Chatbox (UniBot) — xử lý trong chatbot.js, ở đây chỉ dự phòng
  const chatBtn = document.getElementById('chatBtn');
  if (chatBtn) chatBtn.addEventListener('click', () => {
    if (window.UniBot) UniBot.toggle();
  });

  // Áp dụng cài đặt đã lưu khi vừa tải trang
  applyTheme(getCurrentTheme(), true);
  applyFontScale(getCurrentFontScale(), true);
  applyContrast(getCurrentContrast(), true);
}

/* ---------- 5. NÚT QUAY LẠI ĐẦU / VỀ CUỐI TRANG (dùng chung mọi trang) ---------- */
function initScrollJumpControls() {
  if (document.getElementById('scrollJumpControls')) return;

  const wrap = document.createElement('div');
  wrap.className = 'scroll-jump-controls is-hidden';
  wrap.id = 'scrollJumpControls';
  wrap.setAttribute('role', 'group');

  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'scroll-jump-btn';
  topBtn.id = 'scrollTopBtn';
  topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';

  const bottomBtn = document.createElement('button');
  bottomBtn.type = 'button';
  bottomBtn.className = 'scroll-jump-btn';
  bottomBtn.id = 'scrollBottomBtn';
  bottomBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

  wrap.appendChild(topBtn);
  wrap.appendChild(bottomBtn);
  document.body.appendChild(wrap);

  function syncLabels() {
    const isEn = safeStorageGet('unispace_language', 'vi') === 'en';
    wrap.setAttribute('aria-label', isEn ? 'Page scroll controls' : 'Điều hướng cuộn trang');
    topBtn.title = isEn ? 'Back to top' : 'Lên đầu trang';
    topBtn.setAttribute('aria-label', topBtn.title);
    bottomBtn.title = isEn ? 'Go to bottom' : 'Xuống cuối trang';
    bottomBtn.setAttribute('aria-label', bottomBtn.title);
  }

  function getBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: getBehavior() });
  });

  bottomBtn.addEventListener('click', () => {
    const doc = document.documentElement;
    const maxY = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
    window.scrollTo({ top: maxY, behavior: getBehavior() });
  });

  let rafPending = false;
  function updateState() {
    rafPending = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    if (maxScroll < 160) {
      wrap.classList.add('is-hidden');
      return;
    }
    wrap.classList.remove('is-hidden');
    const y = window.scrollY || doc.scrollTop || 0;
    topBtn.disabled = y <= 60;
    bottomBtn.disabled = y >= maxScroll - 60;
  }

  function scheduleUpdate() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(updateState);
  }

  syncLabels();
  updateState();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('unispace:change', () => setTimeout(scheduleUpdate, 60));
  document.addEventListener('unispace:languagechange', syncLabels);
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeControls();
  initScrollJumpControls();
});
