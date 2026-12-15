'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('feedbackForm');
  const statusBox = document.getElementById('feedbackStatus');

  document.querySelectorAll('[data-scroll-feedback]').forEach(btn => {
    btn.addEventListener('click', event => {
      if (!form) return;
      event.preventDefault();
      const section = document.getElementById('feedbackSection') || form;
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const firstInput = form.querySelector('input[name="from_name"]');
      if (firstInput) setTimeout(() => firstInput.focus({ preventScroll: true }), 260);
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
        subject: String(raw.subject || '').trim(),
        message: String(raw.message || '').trim(),
        user_role: roleVal === 'student' ? 'Sinh viên' : 'Người đi làm'
      };

      if (!data.from_name || !data.reply_to || !data.subject || !data.message) {
        if (typeof renderEmailStatus === 'function') {
          renderEmailStatus(statusBox, 'error', 'Thiếu thông tin bắt buộc', 'Vui lòng điền đầy đủ họ tên, email, chủ đề và nội dung.');
        }
        toast('Vui lòng điền đầy đủ thông tin trước khi gửi.', 'error');
        return;
      }

      if (typeof isValidEmailAddress === 'function' && !isValidEmailAddress(data.reply_to)) {
        if (typeof renderEmailStatus === 'function') {
          renderEmailStatus(statusBox, 'error', 'Email chưa đúng định dạng', 'Vui lòng nhập đúng địa chỉ email để nhận phản hồi.');
        }
        toast('Địa chỉ email chưa đúng định dạng.', 'error');
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      const labelSpan = button ? button.querySelector('span') : null;
      const originalText = labelSpan ? labelSpan.textContent : (button ? button.textContent : '');
      if (button) button.disabled = true;
      if (labelSpan) labelSpan.textContent = 'Đang gửi...';

      if (typeof renderEmailStatus === 'function') {
        renderEmailStatus(statusBox, 'sending', 'Đang gửi góp ý qua EmailJS...', 'Đang kết nối máy chủ EmailJS để xác nhận.');
      }

      try {
        const result = await sendUniSpaceEmail(data);
        if (result.ok) {
          form.reset();
          if (typeof renderEmailStatus === 'function') {
            renderEmailStatus(
              statusBox,
              'success',
              'Đã gửi góp ý thành công!',
              'Phản hồi từ ' + result.via + ': ' + result.status + ' ' + result.text + ' — Cảm ơn ' + data.from_name + ', mình sẽ phản hồi qua ' + data.reply_to + '.'
            );
          }
          toast('Đã gửi góp ý thành công (' + result.status + ' ' + result.text + ')!');
        } else {
          const codePrefix = result.status ? ('Mã ' + result.status + ': ') : '';
          if (typeof renderEmailStatus === 'function') {
            renderEmailStatus(
              statusBox,
              'error',
              'Không thể gửi qua EmailJS',
              'Phản hồi lỗi: ' + codePrefix + result.error,
              buildUniSpaceMailto(data)
            );
          }
          toast('Chưa gửi được (' + result.error + ').', 'error');
        }
      } catch (error) {
        console.error(error);
        if (typeof renderEmailStatus === 'function') {
          renderEmailStatus(
            statusBox,
            'error',
            'Lỗi kết nối EmailJS',
            (error && error.message) || 'Vui lòng thử lại sau ít phút.',
            buildUniSpaceMailto(data)
          );
        }
        toast('Chưa gửi được. Vui lòng thử lại sau.', 'error');
      } finally {
        if (button) button.disabled = false;
        if (labelSpan) labelSpan.textContent = originalText || 'Gửi góp ý';
      }
    });
  }

  const printCv = document.getElementById('printCv');
  if (printCv) printCv.addEventListener('click', () => window.print());
});
