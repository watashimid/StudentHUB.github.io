'use strict';
/* Cấu hình EmailJS cho UniSpace
   Biến gửi lên template:
   {{from_name}} {{name}} {{reply_to}} {{email}} {{from_email}}
   {{subject}} {{title}} {{message}} {{user_role}} {{to_email}} {{sent_at}} */
const EMAIL_CONFIG = {
  publicKey: '-sSAvmXu8rnBvziw7',
  serviceId: 'service_02ky569',
  templateId: 'template_4t6apgn',
  receiver: '25816006@student.hcmute.edu.vn'
};

let emailJsInitialized = false;

function buildUniSpaceMailto(payload) {
  const receiver = EMAIL_CONFIG.receiver || '25816006@student.hcmute.edu.vn';
  const subject = '[UniSpace] ' + (payload.subject || 'Liên hệ');
  const bodyLines = [
    payload.message || '',
    '',
    '---',
    'Người gửi: ' + (payload.from_name || 'Khách'),
    'Email phản hồi: ' + (payload.reply_to || ''),
    payload.user_role ? 'Vai trò: ' + payload.user_role : ''
  ].filter(Boolean).join('\n');
  return 'mailto:' + receiver + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyLines);
}

function buildEmailJsParams(payload) {
  const nowStr = new Date().toLocaleString('vi-VN');
  return {
    from_name: payload.from_name,
    name: payload.from_name,
    reply_to: payload.reply_to,
    email: payload.reply_to,
    from_email: payload.reply_to,
    subject: payload.subject,
    title: payload.subject,
    message: payload.message,
    user_role: payload.user_role || 'Khách',
    to_email: EMAIL_CONFIG.receiver,
    sent_at: nowStr
  };
}

async function sendUniSpaceEmail(payload) {
  const cfg = EMAIL_CONFIG;
  if (!(cfg.publicKey && cfg.serviceId && cfg.templateId)) {
    return { ok: false, status: 0, error: 'Chưa cấu hình đầy đủ mã EmailJS.' };
  }

  const templateParams = buildEmailJsParams(payload);

  if (window.emailjs && typeof window.emailjs.send === 'function') {
    try {
      if (!emailJsInitialized && typeof window.emailjs.init === 'function') {
        window.emailjs.init({ publicKey: cfg.publicKey });
        emailJsInitialized = true;
      }
      const res = await window.emailjs.send(cfg.serviceId, cfg.templateId, templateParams, {
        publicKey: cfg.publicKey
      });
      return {
        ok: true,
        status: (res && res.status) || 200,
        text: (res && res.text) || 'OK',
        via: 'EmailJS SDK'
      };
    } catch (err) {
      const detail = (err && (err.text || err.message)) || 'Lỗi khi gửi qua EmailJS SDK';
      return {
        ok: false,
        status: (err && err.status) || 0,
        error: String(detail).trim()
      };
    }
  }

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: cfg.templateId,
        user_id: cfg.publicKey,
        template_params: templateParams
      })
    });
    const text = (await res.text()).trim();
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: text || ('HTTP ' + res.status)
      };
    }
    return {
      ok: true,
      status: res.status || 200,
      text: text || 'OK',
      via: 'EmailJS API'
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: (err && err.message) || 'Không thể kết nối tới máy chủ EmailJS'
    };
  }
}

function renderEmailStatus(box, state, title, detail, mailtoUrl) {
  if (!box) return;
  box.hidden = false;
  box.className = 'feedback-status is-' + state;
  box.textContent = '';

  const strong = document.createElement('strong');
  strong.textContent = title;
  box.appendChild(strong);

  if (detail) {
    const desc = document.createElement('span');
    desc.className = 'feedback-status-detail';
    desc.textContent = detail;
    box.appendChild(desc);
  }

  if (mailtoUrl) {
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.className = 'feedback-fallback-link';
    link.textContent = 'Mở ứng dụng email để gửi thủ công →';
    box.appendChild(link);
  }
}

function isValidEmailAddress(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('quickEmailModal');
  const form = document.getElementById('quickEmailForm');
  const statusBox = document.getElementById('quickEmailStatus');
  const submitBtn = document.getElementById('quickEmailSubmitBtn');

  document.querySelectorAll('[data-open-email-modal]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (!modal) return;
      event.preventDefault();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.textContent = '';
      }
      if (typeof showModal === 'function') showModal('quickEmailModal');
      else modal.classList.add('open');
      const nameInput = form ? form.querySelector('input[name="from_name"]') : null;
      if (nameInput) setTimeout(() => nameInput.focus(), 60);
    });
  });

  if (form) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const raw = Object.fromEntries(new FormData(form));
      const roleVal = typeof getRole === 'function' ? getRole() : 'worker';
      const data = {
        from_name: String(raw.from_name || '').trim(),
        reply_to: String(raw.reply_to || '').trim(),
        subject: String(raw.subject || '').trim() || 'Liên hệ từ UniSpace',
        message: String(raw.message || '').trim(),
        user_role: roleVal === 'student' ? 'Sinh viên' : 'Người đi làm'
      };

      if (!data.from_name || !data.reply_to || !data.message) {
        renderEmailStatus(statusBox, 'error', 'Thiếu thông tin bắt buộc', 'Vui lòng điền họ tên, email và nội dung trước khi gửi.');
        if (window.toast) toast('Vui lòng điền đầy đủ thông tin trước khi gửi.', 'error');
        return;
      }
      if (!isValidEmailAddress(data.reply_to)) {
        renderEmailStatus(statusBox, 'error', 'Email chưa đúng định dạng', 'Vui lòng kiểm tra lại địa chỉ email để mình có thể phản hồi cho bạn.');
        if (window.toast) toast('Địa chỉ email chưa đúng định dạng.', 'error');
        return;
      }

      const defaultLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang gửi...';
      }
      renderEmailStatus(statusBox, 'sending', 'Đang gửi email qua EmailJS...', 'Vui lòng chờ phản hồi từ hệ thống EmailJS.');

      const result = await sendUniSpaceEmail(data);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultLabel || 'Gửi email';
      }

      if (result.ok) {
        form.reset();
        renderEmailStatus(
          statusBox,
          'success',
          'Đã gửi email thành công!',
          'Phản hồi từ ' + result.via + ': ' + result.status + ' ' + result.text + ' — Mình sẽ trả lời qua ' + data.reply_to + '.'
        );
        if (window.toast) toast('Đã gửi email thành công (' + result.status + ' ' + result.text + ')!');
      } else {
        const statusText = result.status ? ('Mã ' + result.status + ': ') : '';
        renderEmailStatus(
          statusBox,
          'error',
          'EmailJS chưa gửi được email',
          'Phản hồi lỗi: ' + statusText + result.error,
          buildUniSpaceMailto(data)
        );
        if (window.toast) toast('Gửi email thất bại: ' + result.error, 'error');
      }
    });
  }
});
