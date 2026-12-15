'use strict';

const ExcelIO = (function () {

  /* ---------- 1. KIỂM TRA THƯ VIỆN ---------- */
  function checkLib() {
    if (!window.XLSX) {
      toast('Không tải được thư viện Excel (SheetJS). Cần kết nối mạng để dùng tính năng này.', 'error');
      return false;
    }
    return true;
  }

  /* ---------- 2. XUẤT FILE EXCEL ---------- */
  function downloadWorkbook(wb, filename) {
    XLSX.writeFile(wb, filename);
    toast('Yay! Đã xuất file ' + filename + ' thành công.');
  }

  /** Xuất toàn bộ giao dịch ra Excel */
  function exportTransactions(transactions, categories) {
    if (!checkLib()) return;
    const rows = transactions.map(t => {
      const cat = categories.find(c => c.id === t.categoryId);
      return {
        'Tên giao dịch': t.name,
        'Số tiền': Number(t.amount),
        'Loại': t.type === 'income' ? 'Thu' : 'Chi',
        'Ngày': t.date,
        'Danh mục': cat ? cat.name : '',
        'Ví / Tài khoản': t.wallet || '',
        'Ghi chú': t.note || '',
        'Tags': (t.tags || []).join(', ')
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 24 }, { wch: 14 }, { wch: 8 }, { wch: 12 }, { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 18 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Giao dịch');
    downloadWorkbook(wb, 'unispace_giao_dich_' + todayStr() + '.xlsx');
  }

  /** Xuất lịch trình ra Excel */
  function exportEvents(events) {
    if (!checkLib()) return;
    const typeNames = { study: 'Cuộc họp', homework: 'Việc cần nộp', deadline: 'Deadline', exam: 'Lịch hẹn', work: 'Làm thêm', personal: 'Cá nhân', fun: 'Giải trí', group: 'Sự kiện nhóm' };
    const rows = events.map(e => ({
      'Tên sự kiện': e.title,
      'Ngày': e.date,
      'Bắt đầu': e.allDay ? '' : e.start,
      'Kết thúc': e.allDay ? '' : e.end,
      'Cả ngày': e.allDay ? 'Có' : 'Không',
      'Loại': typeNames[e.type] || e.type,
      'Địa điểm': e.location || '',
      'Mô tả': e.desc || '',
      'Màu': e.color || ''
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 26 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 9 }, { wch: 14 }, { wch: 18 }, { wch: 26 }, { wch: 10 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Lịch trình');
    downloadWorkbook(wb, 'unispace_lich_trinh_' + todayStr() + '.xlsx');
  }

  /** Xuất danh sách công việc / deadline ra Excel */
  function exportTasks(tasks) {
    if (!checkLib()) return;
    const prioNames = { low: 'Thấp', medium: 'Trung bình', high: 'Cao' };
    const rows = tasks.map(t => ({
      'Công việc': t.title,
      'Deadline': t.deadline,
      'Ưu tiên': prioNames[t.priority] || t.priority,
      'Dự án': t.subject || '',
      'Trạng thái': t.done ? 'Đã xong' : 'Chưa xong'
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 34 }, { wch: 12 }, { wch: 12 }, { wch: 16 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Công việc');
    downloadWorkbook(wb, 'unispace_cong_viec_' + todayStr() + '.xlsx');
  }

  /* ---------- 3. ĐỌC & KIỂM TRA FILE IMPORT ---------- */

  /** Đọc file Excel thành mảng object (dòng đầu là tiêu đề cột) */
  function readSheet(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const wb = XLSX.read(e.target.result, { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
          resolve(rows);
        } catch (err) { reject(err); }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  /** Chuẩn hóa tên cột: bỏ dấu, viết thường để so khớp linh hoạt */
  function normalizeKey(key) {
    return String(key).toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  }

  /** Lấy giá trị của một cột theo nhiều tên khả thi */
  function pick(row, candidates) {
    const keys = Object.keys(row);
    for (const cand of candidates) {
      const found = keys.find(k => normalizeKey(k) === normalizeKey(cand));
      if (found !== undefined) return row[found];
    }
    return '';
  }

  /** Phân tích chuỗi ngày từ Excel: hỗ trợ 'dd/mm/yyyy', 'yyyy-mm-dd', số serial */
  function parseExcelDate(value) {
    if (value === '' || value == null) return '';
    let candidate = '';
    if (typeof value === 'number') {
      const d = XLSX.SSF ? XLSX.SSF.parse_date_code(value) : null;
      if (d) candidate = d.y + '-' + String(d.m).padStart(2, '0') + '-' + String(d.d).padStart(2, '0');
    } else {
      const str = String(value).trim();
      let m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (m) candidate = m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
      else {
        m = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
        if (m) candidate = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
      }
    }
    return isValidDateStr(candidate) ? candidate : '';
  }

  /** Giờ dạng số của Excel (0.5 = 12:00) -> 'HH:MM' */
  function excelTime(v) {
    if (typeof v === 'number' && !Number.isNaN(v)) {
      const min = Math.min(23 * 60 + 59, Math.max(0, Math.round((((v % 1) + 1) % 1) * 1440)));
      return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
    }
    return String(v == null ? '' : v).trim();
  }

  function parseValidTime(str) {
    const m = String(str || '').trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return '';
    const hh = Number(m[1]), mm = Number(m[2]);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return '';
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  /** Kiểm tra trùng: cùng tên + số tiền + ngày + loại */
  function isDuplicate(tx, existing) {
    return existing.some(e =>
      e.name.toLowerCase() === tx.name.toLowerCase() &&
      Number(e.amount) === Number(tx.amount) &&
      e.date === tx.date && e.type === tx.type);
  }

  /**
   * Nhập giao dịch từ file Excel.
   * Trả về { rows: [...], errors: [...] } để hiển thị bước xem trước.
   * Cột bắt buộc: Tên giao dịch, Số tiền, Loại (Thu/Chi), Ngày.
   */
  function importTransactions(file) {
    if (!checkLib()) return Promise.reject(new Error('Thiếu thư viện Excel'));
    return readSheet(file).then(rawRows => {
      const categories = UniDB.getCategories();
      const existing = UniDB.getTransactions().slice();
      const errors = [];
      const rows = rawRows.map((row, idx) => {
        const name = String(pick(row, ['Tên giao dịch', 'Tên', 'Name', 'Mô tả'])).trim();
        const amountRaw = pick(row, ['Số tiền', 'Amount', 'Giá trị']);
        let amount = NaN;
        if (typeof amountRaw === 'number') {
          amount = amountRaw;
        } else {
          let amountText = String(amountRaw).replace(/[^\d.,-]/g, '');
          if (/^-?\d{1,3}(\.\d{3})+,\d+$/.test(amountText)) amountText = amountText.replace(/\./g, '').replace(',', '.');
          else if (/^-?\d{1,3}(,\d{3})+\.\d+$/.test(amountText)) amountText = amountText.replace(/,/g, '');
          else if (/^-?\d{1,3}([.,]\d{3})+$/.test(amountText)) amountText = amountText.replace(/[.,]/g, '');
          else if (/^-?\d+,\d+$/.test(amountText)) amountText = amountText.replace(',', '.');
          amount = Number(amountText);
        }
        const typeRaw = String(pick(row, ['Loại', 'Type'])).trim().toLowerCase();
        const typeNorm = normalizeKey(typeRaw);
        const type = (typeNorm === 'thu' || typeNorm === 'thunhap' || typeNorm === 'income' || typeNorm === 'in') ? 'income' : 'expense';
        const date = parseExcelDate(pick(row, ['Ngày', 'Date', 'Thời gian']));
        const catName = String(pick(row, ['Danh mục', 'Category'])).trim();
        const wallet = String(pick(row, ['Ví / Tài khoản', 'Ví', 'Wallet', 'Tài khoản'])).trim() || UniDB.getDefaultWallet();
        const note = String(pick(row, ['Ghi chú', 'Note'])).trim();
        const tagsRaw = String(pick(row, ['Tags', 'Tag'])).trim();

        let category = categories.find(c => normalizeKey(c.name) === normalizeKey(catName) && c.type === type);
        if (!category) category = categories.find(c => c.name === 'Khác' && c.type === type);

        const result = {
          name: name, amount: amount, type: type, date: date,
          categoryId: category ? category.id : '',
          categoryName: category ? category.name : catName,
          wallet: wallet, note: note,
          tags: tagsRaw ? tagsRaw.split(',').map(s => s.trim()).filter(Boolean) : [],
          valid: true, duplicate: false, error: ''
        };

        if (!name) { result.valid = false; result.error = 'Thiếu tên giao dịch'; }
        else if (!Number.isFinite(amount) || amount <= 0) { result.valid = false; result.error = 'Số tiền không hợp lệ'; }
        else if (!date) { result.valid = false; result.error = 'Ngày không hợp lệ (dùng dd/mm/yyyy)'; }
        else if (isDuplicate(result, existing)) { result.duplicate = true; }
        else { existing.push(result); }

        if (!result.valid) errors.push('Dòng ' + (idx + 2) + ': ' + result.error);
        return result;
      });
      return { rows: rows, errors: errors };
    });
  }

  /**
   * Nhập lịch trình từ file Excel.
   * Cột bắt buộc: Tên sự kiện, Ngày. Bắt đầu/Kết thúc dạng HH:MM.
   */
  function importEvents(file) {
    if (!checkLib()) return Promise.reject(new Error('Thiếu thư viện Excel'));
    return readSheet(file).then(rawRows => {
      const existing = UniDB.getEvents().slice();
      const errors = [];
      const typeMap = {
        'cuộc họp': 'study', 'việc cần nộp': 'homework', 'lịch hẹn': 'exam',
        'lịch học': 'study', 'bài tập': 'homework', 'deadline': 'deadline',
        'thi cử': 'exam', 'làm thêm': 'work', 'cá nhân': 'personal',
        'giải trí': 'fun', 'sự kiện nhóm': 'group',
        'study': 'study', 'homework': 'homework', 'exam': 'exam',
        'work': 'work', 'personal': 'personal', 'fun': 'fun', 'group': 'group',
        'meeting': 'study', 'class': 'study', 'assignment': 'homework',
        'deliverable': 'homework', 'appointment': 'exam', 'part-time work': 'work',
        'entertainment': 'fun', 'leisure': 'fun', 'group event': 'group'
      };
      const rows = rawRows.map((row, idx) => {
        const title = String(pick(row, ['Tên sự kiện', 'Tên', 'Title', 'Sự kiện'])).trim();
        const date = parseExcelDate(pick(row, ['Ngày', 'Date']));
        const startRaw = excelTime(pick(row, ['Bắt đầu', 'Start', 'Từ']));
        const endRaw = excelTime(pick(row, ['Kết thúc', 'End', 'Đến']));
        const allDayRaw = String(pick(row, ['Cả ngày', 'All day'])).trim().toLowerCase();
        const typeRaw = String(pick(row, ['Loại', 'Type'])).trim().toLowerCase();
        const location = String(pick(row, ['Địa điểm', 'Location'])).trim();
        const desc = String(pick(row, ['Mô tả', 'Description'])).trim();
        const color = String(pick(row, ['Màu', 'Color'])).trim();
        const parsedStart = parseValidTime(startRaw);
        const parsedEnd = parseValidTime(endRaw);
        const hasInvalidStart = Boolean(startRaw) && !parsedStart;
        const hasInvalidEnd = Boolean(endRaw) && !parsedEnd;
        const allDay = allDayRaw === 'có' || allDayRaw === 'yes' || allDayRaw === 'true' || allDayRaw === '1';

        let computedStart = parsedStart || '08:00';
        let computedEnd = parsedEnd;
        if (!computedEnd) {
          if (parsedStart) {
            const parts = parsedStart.split(':').map(Number);
            const startMins = parts[0] * 60 + parts[1];
            if (startMins >= 23 * 60 + 59) {
              computedStart = '23:30';
              computedEnd = '23:59';
            } else {
              const endMins = Math.min(23 * 60 + 59, startMins + 60);
              computedEnd = String(Math.floor(endMins / 60)).padStart(2, '0') + ':' + String(endMins % 60).padStart(2, '0');
            }
          } else {
            computedEnd = '09:00';
          }
        }

        const result = {
          title: title, date: date,
          start: computedStart,
          end: computedEnd,
          allDay: allDay,
          type: typeMap[typeRaw] || 'study',
          location: location, desc: desc,
          color: safeColor(color, '#5F6FDB'),
          valid: true, duplicate: false, error: ''
        };
        if (!title) { result.valid = false; result.error = 'Thiếu tên sự kiện'; }
        else if (!date) { result.valid = false; result.error = 'Ngày không hợp lệ'; }
        else if (!allDay && (hasInvalidStart || hasInvalidEnd)) { result.valid = false; result.error = 'Giờ không hợp lệ (dùng HH:MM)'; }
        else if (!allDay && result.end <= result.start) { result.valid = false; result.error = 'Giờ kết thúc phải sau giờ bắt đầu'; }
        else if (existing.some(e => e.title.toLowerCase() === title.toLowerCase() && e.date === date && (e.allDay ? 'allday' : e.start) === (allDay ? 'allday' : result.start))) {
          result.duplicate = true;
        } else {
          existing.push(result);
        }
        if (!result.valid) errors.push('Dòng ' + (idx + 2) + ': ' + result.error);
        return result;
      });
      return { rows: rows, errors: errors };
    });
  }

  return {
    exportTransactions: exportTransactions,
    exportEvents: exportEvents,
    exportTasks: exportTasks,
    importTransactions: importTransactions,
    importEvents: importEvents
  };
})();
