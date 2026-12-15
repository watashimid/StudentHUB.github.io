(function () {
  'use strict';

  const KEY = 'unispace_language';
  const USER_CONTENT_SEL = '.tx-name,.note-card h4,.note-card p,.todo-title,.task-title,.ce-title,.up-name,.ai-title,.tc-name,.nc-name,.ge-name,.group-pill,.member-chip,.chat-msg.user';

  function readStorage(key, fallback) {
    if (typeof window.safeStorageGet === 'function') return window.safeStorageGet(key, fallback);
    try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeStorage(key, value) {
    if (typeof window.safeStorageSet === 'function') return window.safeStorageSet(key, value);
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  const viToEn = {
    // Điều hướng, tài khoản & chung
    'Trang chủ': 'Home',
    'Quản lý chi tiêu': 'Smart Expense',
    'Lịch trình thông minh': 'Smart Schedule',
    'Liên hệ': 'Contact',
    'LIÊN HỆ': 'CONTACT',
    'Đổi theme': 'Change theme',
    'Mở UniBot': 'Open UniBot',
    'Tài khoản demo': 'Demo account',
    'Đăng nhập demo': 'Demo sign-in',
    'Đổi tên / đăng nhập': 'Change name / sign in',
    'Bộ sưu tập giao diện': 'Theme Gallery',
    'Đặt lại dữ liệu demo': 'Reset Demo Data',
    '↺ Đặt lại dữ liệu demo': '↺ Reset Demo Data',
    'Menu': 'Menu',
    'CHÀO MỪNG ĐẾN UNISPACE': 'WELCOME TO UNISPACE',
    'Đăng nhập': 'Sign in',
    'Chỉ cần nhập tên. Dữ liệu được lưu trên thiết bị này.': 'Just enter your name. Data is saved on this device.',
    'Tên của bạn': 'Your name',
    'Mật khẩu': 'Password',
    'Nhập tên hiển thị': 'Enter a display name',
    'Nhập mật khẩu': 'Enter a password',
    'Tiếp tục': 'Continue',
    'Người đi làm': 'Working professional',
    'Sinh viên': 'Student',
    'Vai trò': 'Role',

    // Tiêu đề trang & footer
    'UniSpace — Your Work Life, Organized': 'UniSpace — Your Work Life, Organized',
    'UniSpace — Your Work Life, Organized ': 'UniSpace — Your Work Life, Organized ',
    'UniSpace — Your Student Life, Organized': 'UniSpace — Your Student Life, Organized',
    'UniSpace — Trang chủ | Your Work Life, Organized': 'UniSpace — Dashboard | Your Work Life, Organized',
    'UniSpace — Trang chủ | Your Student Life, Organized': 'UniSpace — Dashboard | Your Student Life, Organized',
    'UniSpace — Liên hệ | Contact': 'UniSpace — Personal Contact',
    'UniSpace — Smart Expense | Quản lý thu chi': 'UniSpace — Smart Expense | Money management',
    'UniSpace — Smart Schedule | Quản lý lịch trình': 'UniSpace — Smart Schedule | Calendar',
    'Đồ án Thiết kế Web • Dữ liệu demo giả lập • Lưu trữ bằng localStorage': 'Web Design project • Fictional demo data • Stored in localStorage',

    // Liên hệ
    'Các cách liên hệ': 'Ways to contact me',
    'Gọi điện': 'Call',
    'Sao chép SĐT': 'Copy phone number',
    'Liên hệ cá nhân': 'Personal contact',
    'Mình luôn sẵn sàng kết nối và trao đổi với bạn.': 'I’m always happy to connect and chat with you.',
    'Hotline': 'Hotline',
    'Email': 'Email',
    'Lương Thị Mai Linh': 'Lương Thị Mai Linh',
    'Gọi cho mình': 'Call me',
    'Gửi email': 'Send email',
    'Facebook': 'Facebook',
    'Sao chép số điện thoại': 'Copy phone number',
    'Đã sao chép số điện thoại.': 'Phone number copied.',
    'Có thắc mắc hay góp ý về UniSpace?': 'Questions or feedback about UniSpace?',
    'Số điện thoại': 'Phone number',
    'Thành viên nhóm thực hiện UniSpace': 'UniSpace project contributor',
    'Thông tin liên hệ cá nhân': 'Personal contact information',
    'UniSpace được xây dựng bằng HTML, CSS và JavaScript thuần.': 'UniSpace is built with HTML, CSS, and vanilla JavaScript.',

    // Dashboard & Quick Actions
    'Tổng quan tài chính': 'Financial Overview',
    'Tổng quan công việc': 'Work Overview',
    'Tổng quan học tập': 'Study Overview',
    'Sự kiện sắp tới': 'Upcoming Events',
    'Năng suất': 'Productivity',
    'Quản lý ghi chú': 'Note Manager',
    'Máy tính thông minh': 'Smart Calculator',
    'Máy tính': 'Calculator',
    'Thêm giao dịch': 'Add Transaction',
    'Thêm lịch': 'Add Schedule',
    'Thêm công việc': 'Add Task',
    'Thêm ghi chú': 'Add Note',
    '+ Thêm ghi chú': '+ Add Note',
    'Chi tiêu nhóm': 'Group Expense',
    'Mở máy tính': 'Open Calculator',
    'Chia tiền nhanh': 'Quick split',
    'cuộc hẹn hôm nay': 'meetings today',
    'buổi học hôm nay': 'classes today',
    'việc cần làm': 'tasks to do',
    'Số dư:': 'Balance:',
    'Chi tiết →': 'Details →',
    'Xem tất cả →': 'View all →',
    'Mở Schedule →': 'Open Schedule →',
    'Truy cập nhanh Schedule': 'Open Schedule',
    'Tạo nhanh': 'Quick add',
    'Mở rộng': 'Expand',
    'Xem tất cả': 'View all',
    'Xem chi tiết': 'View details',
    'Thêm mới': 'Add new',
    'Quay lại': 'Back',
    'Mở lịch họp': 'Open your schedule',
    'Mở lịch học': 'Open your class schedule',
    'Mở danh sách công việc': 'Open your task list',
    'Mở quản lý chi tiêu': 'Open expense management',

    // Tài chính & Ngân sách
    'Quản lý thu chi thông minh — tiêu tiền có kế hoạch, chủ động mỗi ngày.': 'Smart money management — plan your spending and stay proactive every day.',
    'Quản lý thu chi thông minh — tiêu tiền có kế hoạch, sinh viên vẫn sống chill.': 'Smart money management — plan your spending and enjoy student life worry-free.',
    'Tổng số dư hiện tại': 'Current balance',
    'Số dư hiện tại': 'Current balance',
    'Tổng số dư': 'Total balance',
    'Thu tháng này': 'Income this month',
    'Chi tháng này': 'Expenses this month',
    'Thu nhập tháng này': 'Income this month',
    'Chi tiêu tháng này': 'Expenses this month',
    'Tổng thu nhập tháng này': 'Income this month',
    'Tổng chi tiêu tháng này': 'Expenses this month',
    'Tổng thu': 'Total income',
    'Tổng thu nhập': 'Total income',
    'Tổng chi': 'Total expenses',
    'Tổng chi tiêu': 'Total expenses',
    'Ngân sách còn lại': 'Budget remaining',
    'Ngân sách tháng này': 'Monthly budget',
    'Ngân sách tháng': 'Monthly budget',
    'Ngân sách theo tháng': 'Monthly budgets',
    'Ngân sách': 'Budgets',
    'Quản lý ngân sách': 'Manage budgets',
    'Thêm ngân sách': 'Add budget',
    'Không có ngân sách': 'No budget set',
    'Chưa đặt ngân sách': 'No budget set',
    'Chưa có ngân sách nào.': 'No budgets yet.',
    'Đã dùng': 'Used',
    'Đã chi': 'Spent',
    'Còn ngân sách': 'Budget left',
    'Số tiền còn lại': 'Remaining amount',
    'Giao dịch gần đây': 'Recent transactions',
    'Danh sách giao dịch': 'Transaction list',
    'Giao dịch': 'Transactions',
    'Số giao dịch': 'Transactions',
    'Tổng giao dịch': 'Total transactions',
    'Chưa có giao dịch nào': 'No transactions yet',
    'Không có giao dịch nào': 'No transactions found',
    'Tháng này chưa có giao dịch nào.': 'No transactions this month.',
    'Hãy thêm giao dịch đầu tiên của bạn!': 'Add your first transaction!',
    'Chi tiêu nhiều nhất:': 'Top spending category:',
    'Tháng này bạn chưa chi tiêu cho danh mục nào.': 'No spending recorded this month.',
    'Sửa giao dịch': 'Edit transaction',
    'Lưu giao dịch': 'Save transaction',
    'Thêm giao dịch mới': 'Add transaction',
    'Tên giao dịch': 'Transaction name',
    'Số tiền': 'Amount',
    'Số tiền (₫)': 'Amount (₫)',
    'Loại giao dịch': 'Transaction type',
    'Chi tiết giao dịch': 'Transaction details',
    'Danh mục': 'Category',
    'Quản lý danh mục': 'Manage categories',
    'Thêm danh mục': 'Add category',
    'Chưa có danh mục nào.': 'No categories yet.',
    'Không có danh mục': 'No category',
    'Ngày giao dịch': 'Date',
    'Ghi chú': 'Note',
    'Ghi chú thêm (không bắt buộc)': 'Optional note',
    'Tags (cách nhau bằng dấu phẩy)': 'Tags (comma-separated)',
    'VD: bạn bè, công việc': 'e.g. friends, work',
    'VD: bạn bè, học tập': 'e.g. friends, study',
    'Ví / tài khoản': 'Wallet / account',
    'Ví / Tài khoản': 'Wallet / Account',
    'Ví tiền mặt': 'Cash wallet',
    'Ví': 'Wallet',
    'Ví & số dư': 'Wallets & balances',
    'Tên ví': 'Wallet name',
    'Thêm ví': 'Add wallet',
    'Ví mặc định': 'Default wallet',
    'Đặt làm mặc định': 'Set as default',
    'Số dư': 'Balance',
    'Ví dụ: Tiền mặt, MBbank...': 'e.g. Cash, MBbank...',
    'Vui lòng nhập tên ví.': 'Enter a wallet name.',
    'Ví này đã tồn tại.': 'This wallet already exists.',
    'Đã thêm ví.': 'Wallet added.',
    'Đã cập nhật ví mặc định.': 'Default wallet updated.',
    'Thu nhập': 'Income',
    'Chi tiêu': 'Expense',
    'Báo cáo': 'Reports',
    'Thu & Chi theo tháng': 'Income & expenses by month',
    'Dòng tiền theo thời gian': 'Cash flow over time',
    'Chi tiêu theo danh mục': 'Expenses by category',
    'Chi tiêu theo tháng': 'Monthly expenses',

    // Danh mục mặc định (Work + Student)
    'Ăn uống': 'Food & drink',
    'Đi lại': 'Transport',
    'Di chuyển': 'Transport',
    'Công việc': 'Work',
    'Học tập': 'Study',
    'Sinh hoạt phí': 'Living expenses',
    'Giải trí': 'Leisure',
    'Mua sắm': 'Shopping',
    'Sức khỏe': 'Health',
    'Hóa đơn': 'Bills',
    'Tiện ích': 'Utilities',
    'Lương': 'Salary',
    'Phụ cấp': 'Allowance',
    'Thưởng': 'Bonus',
    'Học bổng': 'Scholarship',
    'Tiền gia đình': 'Family support',
    'Làm thêm': 'Part-time work',
    'Thu nhập khác': 'Other income',
    'Chi tiêu khác': 'Other expense',
    'Khác': 'Other',

    // Chia tiền nhóm
    'Chia tiền nhóm': 'Group expenses',
    'Chi tiết nhóm': 'Group details',
    'Thành viên': 'Members',
    'Bảng đối soát công nợ': 'Balance settlement',
    'Gợi ý thanh toán tối ưu': 'Suggested settlements',
    'Các khoản chi chung': 'Shared expenses',
    'Tạo nhóm mới': 'Create a group',
    'Thêm khoản chi chung': 'Add shared expense',
    'Thêm khoản chi': 'Add expense',
    'Xóa nhóm': 'Delete group',
    'Chia đều': 'Split equally',
    'Người trả': 'Paid by',
    'Người tham gia': 'Participants',
    'Số tiền mỗi người': 'Amount per person',
    'Chưa thanh toán': 'Unpaid',
    'Đã thanh toán': 'Paid',
    'Đối soát': 'Settlement',

    // Lịch trình (Work + Student)
    'Cuộc họp, deadline, công việc — tất cả trong một nơi. Kéo thả để đổi giờ, bấm vào ô trống để tạo sự kiện.': 'Meetings, deadlines, and tasks — all in one place. Drag to reschedule or click an empty slot to add an event.',
    'Lịch học, deadline, công việc — tất cả trong một nơi. Kéo thả để đổi giờ, bấm vào ô trống để tạo sự kiện.': 'Classes, deadlines, and tasks — all in one place. Drag to reschedule or click an empty slot to add an event.',
    'Cuộc hẹn tiếp theo': 'Next meeting',
    'Môn học tiếp theo': 'Next class',
    'Lịch hẹn hôm nay': "Today's meetings",
    'Lịch học hôm nay': "Today's classes",
    'Lịch trình hôm nay': "Today's schedule",
    'Lịch trình': 'Schedule',
    'Lịch của tôi': 'My schedule',
    'Việc cần làm & Deadline': 'Tasks & deadlines',
    'Tiến độ công việc': 'Work progress',
    'Tiến độ học tập': 'Study progress',
    'Deadline sắp tới': 'Upcoming deadlines',
    'Hôm nay không có lịch họp': 'No meetings today',
    'Hôm nay không có lịch học': 'No classes today',
    'Đã xong toàn bộ lịch hôm nay': 'All done for today',
    'Hôm nay không có lịch họp. Nghỉ ngơi hoặc ôn bài nhẹ nhàng nhé!': 'No meetings today. Take a break or do a little review!',
    'Hôm nay không có lịch học. Nghỉ ngơi hoặc ôn bài nhẹ nhàng nhé!': 'No classes today. Take a break or do a little review!',
    'Không có lịch hôm nay': 'No events today',
    'Tận hưởng ngày nghỉ hoặc ôn bài nhẹ nhàng nhé!': 'Enjoy your day off or do a little review!',
    'Ngày hôm nay trống trải': 'Your day is clear',
    'Thêm lịch trình mới để ngày thêm ý nghĩa!': 'Add an event to make the day meaningful!',
    'Chưa có sự kiện sắp tới': 'No upcoming events',
    'Tạo lịch trình mới trong Smart Schedule nhé!': 'Create an event in Smart Schedule!',
    'Không có sự kiện nào.': 'No events.',
    'Chưa có địa điểm': 'No location specified',
    'Cuộc họp': 'Meeting',
    'Lịch học': 'Class',
    'Việc cần nộp': 'Deliverable',
    'Bài tập': 'Assignment',
    'Lịch hẹn': 'Appointment',
    'Thi cử': 'Exam',
    'Cá nhân': 'Personal',
    'Sự kiện nhóm': 'Group event',
    'Sự kiện': 'Event',
    'sự kiện': 'events',
    'Tạo sự kiện': 'Create event',
    'Thêm sự kiện': 'Add event',
    'Thêm lịch trình mới': 'Add an event',
    'Chỉnh sửa sự kiện': 'Edit event',
    'Lưu sự kiện': 'Save event',
    'Xóa sự kiện': 'Delete event',
    'Chi tiết sự kiện': 'Event details',
    'Tên sự kiện': 'Event title',
    'Loại sự kiện': 'Event types',
    'Địa điểm': 'Location',
    'Mô tả': 'Description',
    'Ngày': 'Date',
    'Tuần': 'Week',
    'Tháng': 'Month',
    'Agenda': 'Agenda',
    'Bắt đầu': 'Start',
    'Kết thúc': 'End',
    'Giờ bắt đầu': 'Start time',
    'Giờ kết thúc': 'End time',
    'Cả ngày': 'All day',
    'Nhắc nhở': 'Reminder',
    'Nhắc nhở trước': 'Remind me',
    'Không nhắc': 'No reminder',
    'Màu sự kiện': 'Event color',
    'Lặp lại': 'Repeat',
    'Không lặp lại': 'Does not repeat',
    'Hằng ngày': 'Daily',
    'Hằng tuần': 'Weekly',
    'Hằng tháng': 'Monthly',
    'Hằng năm': 'Yearly',
    'Tùy chỉnh ngày trong tuần': 'Custom weekdays',
    'Chọn các thứ lặp lại': 'Repeat on weekdays',
    'Sự kiện lặp sẽ được tạo sẵn cho 12 tuần tới để hiển thị trên lịch.': 'Recurring events are generated for the next 12 weeks.',
    'Kéo thả sự kiện để đổi thời gian.': 'Drag and drop events to reschedule.',
    'Giữ Ctrl và kéo ngày này sang ngày khác để sao chép lịch cả ngày': 'Hold Ctrl and drag this date to another day to copy its schedule.',
    'Giữ Ctrl rồi kéo tiêu đề ngày sang ngày khác để sao chép toàn bộ lịch trong ngày (kèm giờ, màu, nhắc nhở, địa điểm, mô tả và công việc).': 'Hold Ctrl and drag a day heading to another date to copy the full day schedule, including times, colors, reminders, locations, descriptions, and tasks.',

    // Task & Năng suất
    'Task Manager': 'Task Manager',
    'Tạo task': 'Create task',
    'Tên công việc': 'Task name',
    'Lưu công việc': 'Save task',
    'Chưa có công việc nào.': 'No tasks yet.',
    'Deadline': 'Deadline',
    'Mức ưu tiên': 'Priority',
    'Thấp': 'Low',
    'Trung bình': 'Medium',
    'Cao': 'High',
    'Gắn với dự án': 'Project',
    'Gắn với môn học': 'Subject',
    'Dự án': 'Project',
    'Môn học': 'Subject',
    'Đã hoàn thành công việc': 'Tasks completed',
    'Không còn việc nào. Tuyệt vời! ': 'Nothing left to do. Great job! ',
    'Không có deadline nào. Tuyệt vời! ': 'No upcoming deadlines. Great! ',
    'Chưa có việc nào hoàn thành gần đây.': 'No recently completed tasks.',
    'Vừa hoàn thành gần đây': 'Recently completed',
    'Đã xong': 'Done',
    'Còn lại': 'Remaining',
    'hoàn thành': 'complete',
    'Hoàn thành': 'Complete',
    'Chưa hoàn thành': 'Incomplete',
    'Đã hoàn thành': 'Completed',
    'Còn': 'Due in',
    'Quá hạn': 'Overdue',
    'Bạn đã hoàn thành nhiệm vụ. ': 'Task completed. ',
    'Đã hoàn thành nhiệm vụ! ': 'Task completed! ',

    // Ghi chú & Câu nói
    'Chỉnh sửa ghi chú': 'Edit note',
    'Lưu ghi chú': 'Save note',
    'Tiêu đề': 'Title',
    'Nội dung': 'Content',
    'Màu giấy nhớ': 'Note color',
    'Viết điều bạn muốn ghi nhớ...': 'Write something to remember...',
    'Bấm "Thêm ghi chú" để ghi lại ý tưởng của bạn.': 'Click "Add Note" to save an idea.',
    'Xóa ghi chú này?': 'Delete this note?',
    'Chia sẻ câu nói': 'Share a quote',
    'Câu nói của bạn': 'Your quote',
    'Viết câu nói truyền cảm hứng...': 'Write an inspiring quote...',
    'Câu nói sẽ được lưu trên trình duyệt này và hiển thị trong lời chào.': 'Your quote will be saved in this browser and shown in the welcome message.',
    'Gửi câu nói': 'Submit quote',
    'Cố lên, từng bước nhỏ mỗi ngày!': 'Keep going—small steps every day!',
    'Yay! Bạn đã hoàn thành tất cả nhiệm vụ. Xuất sắc!': 'You completed every task. Excellent work!',
    'Đừng quên nghỉ ngơi để nạp lại năng lượng.': 'Remember to rest and recharge.',
    'Làm từng việc một, chắc từng bước.': 'One task at a time, steady progress.',
    'Deadline đang đến gần, cố lên nhé!': 'Deadlines are coming up. Keep going!',

    // Máy tính
    'Mẹo: bấm': 'Tip: press',
    'để nhân nhanh': 'to quickly multiply by',
    'để nhân nhanh 1.000 — ví dụ': 'to quickly multiply by 1,000 — for example',
    'Máy tính đã sẵn sàng! Bấm k để nhân 1.000.': 'Calculator ready! Press k to multiply by 1,000.',

    // Bộ lọc, thời gian, hành động & Excel
    'Tất cả': 'All',
    'Tất cả loại': 'All types',
    'Tất cả danh mục': 'All categories',
    'Tìm kiếm': 'Search',
    'Tìm giao dịch...': 'Search transactions...',
    'Lọc': 'Filter',
    'Mọi thời gian': 'Any time',
    'Hôm nay': 'Today',
    'Ngày mai': 'Tomorrow',
    'Tuần này': 'This week',
    'Tuần trước': 'Last week',
    'Tuần sau': 'Next week',
    'Tháng này': 'This month',
    'Tháng trước': 'Last month',
    'Tháng sau': 'Next month',
    'Năm nay': 'This year',
    '7 ngày qua': 'Last 7 days',
    '30 ngày qua': 'Last 30 days',
    '90 ngày qua': 'Last 90 days',
    'Thứ 2': 'Mon',
    'Thứ 3': 'Tue',
    'Thứ 4': 'Wed',
    'Thứ 5': 'Thu',
    'Thứ 6': 'Fri',
    'Thứ 7': 'Sat',
    'Chủ nhật': 'Sun',
    'Chủ Nhật': 'Sun',
    'Thg 1': 'Jan',
    'Thg 2': 'Feb',
    'Thg 3': 'Mar',
    'Thg 4': 'Apr',
    'Thg 5': 'May',
    'Thg 6': 'Jun',
    'Thg 7': 'Jul',
    'Thg 8': 'Aug',
    'Thg 9': 'Sep',
    'Thg 10': 'Oct',
    'Thg 11': 'Nov',
    'Thg 12': 'Dec',
    'Trước': 'Previous',
    'Sau': 'Next',
    'Thêm': 'Add',
    'Lưu': 'Save',
    'Lưu thay đổi': 'Save changes',
    'Cập nhật': 'Update',
    'Tạo mới': 'Create',
    'Hủy': 'Cancel',
    'Xóa': 'Delete',
    'Sửa': 'Edit',
    'Chỉnh sửa': 'Edit',
    'Sao chép': 'Duplicate',
    'Đóng': 'Close',
    'Xác nhận': 'Confirm',
    'Tải xuống': 'Download',
    'Nhập Excel': 'Import Excel',
    'Xuất Excel': 'Export Excel',
    'Import': 'Import',
    'Xem trước dữ liệu Import': 'Import data preview',
    'Xác nhận Import': 'Confirm import',
    'Chọn một file Excel': 'Select an Excel file',
    'Chọn file': 'Choose file',
    'Chọn tháng': 'Select month',
    'Chọn danh mục': 'Select category',
    'Chọn loại': 'Select type',
    'Chọn ngày': 'Select date',
    'Nhập tên': 'Enter a name',
    'Nhập số tiền': 'Enter an amount',
    'Nhập ghi chú': 'Enter a note',

    // Placeholders & Thông báo
    'Chào mừng trở lại!': 'Welcome back!',
    'Xin chào!': 'Hello!',
    'Bạn có thể chỉnh sửa trước khi lưu.': 'You can edit this before saving.',
    'Bạn có thể nhập tiếng Việt hoặc tiếng Anh trong UniBot.': 'You can message UniBot in Vietnamese or English.',
    'VD: Ăn trưa, Mua sách...': 'e.g. Lunch, books...',
    'VD: Họp ABC, Họp nhóm...': 'e.g. Meeting ABC, group meeting...',
    'VD: Học ABC, Họp nhóm...': 'e.g. Subject ABC, group meeting...',
    'VD: Phòng B2-305': 'e.g. Room B2-305',
    'VD: Chuẩn bị tài liệu họp': 'e.g. Prepare meeting slides',
    'VD: Ôn thi môn ABC': 'e.g. Study for Subject ABC',
    'VD: Web Design': 'e.g. Web Design',
    'Lỗi': 'Error',
    'Đang tải...': 'Loading...',
    'Không có dữ liệu': 'No data available',
    'Không tìm thấy kết quả': 'No results found',
    'Không có kết quả phù hợp': 'No matching results',
    'Đã lưu thành công!': 'Saved successfully!',
    'Đã xóa thành công!': 'Deleted successfully!',
    'Lưu thành công': 'Saved successfully',
    'Thao tác thành công': 'Action completed successfully',
    'Vui lòng nhập tiêu đề ghi chú!': 'Please enter a note title!',
    'Vui lòng điền đủ thông tin lịch trình!': 'Please complete all event details!',
    'Đã xóa ghi chú.': 'Note deleted.',
    'Đã cập nhật ghi chú!': 'Note updated!',
    'Yay! Đã thêm ghi chú mới.': 'Note added!',
    'Yay! Đã thêm khoản thu mới.': 'Income added!',
    'Đã thêm giao dịch chi tiêu.': 'Expense added.',
    'Vui lòng điền đủ tên, số tiền và ngày!': 'Please enter a name, amount, and date.',
    'Vui lòng nhập tên công việc và deadline!': 'Please enter a task name and deadline.',
    'Yay! Bạn đã thêm một nhiệm vụ mới.': 'Task added!',
    'Vui lòng nhập tên và mật khẩu để tiếp tục.': 'Enter your name and password to continue.',
    'Không thể lưu tên trong trình duyệt. Vui lòng kiểm tra cài đặt lưu trữ.': 'Could not save your name in this browser. Please check your browser storage settings.',
    'Vui lòng nhập câu nói trước khi gửi.': 'Please enter a quote before submitting.',
    'Không thể lưu câu nói trong trình duyệt. Hãy kiểm tra bộ nhớ trình duyệt rồi thử lại.': 'Could not save your quote in this browser. Check the browser storage settings and try again.',
    'Không thể tải câu nói đã lưu trong trình duyệt.': 'Saved quotes could not be loaded from this browser.',
    'Đã thêm câu nói của bạn!': 'Your quote was added!',
    // Nâng cấp giao diện đa lứa tuổi & trợ năng
    "Cỡ chữ hiển thị": "Text size",
    "Tương phản cao": "High contrast",
    "Theme Gallery & Hiển thị": "Theme Gallery & Display",
    "Chọn giao diện màu sắc, cỡ chữ và độ tương phản phù hợp nhất với mắt bạn — hệ thống sẽ tự động lưu lại.": "Choose the color theme, text size, and contrast most comfortable for your eyes — saved automatically.",
    "Sáng, trung tính, tối giản, dễ đọc": "Bright, neutral, minimal, easy to read",
    "Tối giản, dịu mắt khi làm việc ban đêm": "Minimal dark tone, gentle at night",
    "Kem sữa, caramel ấm áp, thư giãn": "Warm cream and caramel tones",
    "Xanh lá tự nhiên, hài hòa, dễ chịu": "Fresh natural greens, gentle on the eyes",
    "Đã bật chế độ tương phản cao.": "High contrast mode enabled.",
    "Đã tắt chế độ tương phản cao.": "High contrast mode disabled.",
    "Sao chép lịch ngày": "Copy day schedule",
    "Sao chép toàn bộ sự kiện và công việc từ ngày nguồn sang ngày đích mà không cần kéo thả.": "Copy all events and tasks from the source date to the target date without dragging.",
    "Ngày nguồn": "Source date",
    "Ngày đích": "Target date",
    "Sao chép ngay": "Copy now",
    "Ngày đích phải khác ngày nguồn!": "Target date must be different from source date!",
    "+ Thêm giao dịch": "+ Add transaction",
    "+ Thêm lịch trình": "+ Add schedule",
    "+ Thêm công việc": "+ Add task",
    "+ Tạo sự kiện": "+ Create event",
    "+ Thêm ngân sách": "+ Add budget",
    "+ Thêm danh mục": "+ Add category",
    "+ Tạo nhóm mới": "+ Create new group",
    "+ Thêm khoản chi chung": "+ Add group expense",
    "Mẫu chi tiêu": "Expense sample",
    "Mẫu tạo lịch": "Schedule sample",
    "Hướng dẫn": "Help",
    "Hệ thống sẽ cảnh báo khi bạn chi đạt 80% và khi vượt hạn mức.": "Alerts appear when you reach 80% or exceed your budget limit.",
    "Chọn \"Chia đều\" cho nhanh, hoặc chia theo tỷ lệ / số tiền riêng từng người.": "Choose \"Split equally\" for speed, or split by ratio / custom amounts per person.",
    "Tận hưởng ngày nghỉ hoặc thêm lịch mới cho hôm nay nhé!": "Enjoy your free time or add a new event for today!",
    "Tạo lịch trình mới để không bỏ lỡ cuộc hẹn nào nhé!": "Create a new event so you never miss an appointment!",
    "Ghi lại ý tưởng, danh sách cần nhớ hoặc thông tin quan trọng.": "Jot down ideas, checklists, or important notes.",
    "Thêm việc đầu tiên để theo dõi tiến độ nhé!": "Add your first task to track your progress!",
    "Tạo sự kiện mới để bắt đầu sắp xếp lịch trình nhé!": "Create a new event to start organizing your schedule!",
    "Đặt hạn mức chi tiêu theo từng danh mục để kiểm soát ví dễ dàng hơn.": "Set spending limits per category to stay in control of your budget.",
    "Thêm danh mục đầu tiên để phân loại thu chi rõ ràng nhé!": "Add your first category to keep your finances clearly organized!",
    "Thêm khoản chi chung để hệ thống tự tính số tiền cần chuyển.": "Add a shared expense to automatically calculate who owes whom.",
    "Gửi câu hỏi, góp ý hoặc báo lỗi — mình sẽ phản hồi sớm nhất qua email của bạn.": "Send questions, feedback, or bug reports — I will reply to your email as soon as possible.",
    "Nhập họ và tên": "Enter your full name",
    "Viết nội dung bạn muốn trao đổi...": "Write your message here...",
    "Gửi góp ý": "Send feedback",
    "Gửi email nhanh": "Quick Email",
    "Gửi tin nhắn trực tiếp qua EmailJS đến 25816006@student.hcmute.edu.vn.": "Send a direct message via EmailJS to 25816006@student.hcmute.edu.vn.",
    "VD: Trao đổi về UniSpace / Góp ý": "e.g., About UniSpace / Feedback",
    "Mở app email": "Open email app",
    "NGUỒN THAM KHẢO": "REFERENCES",
    "Nguồn cảm hứng & tham khảo": "Inspiration & References",
    "UniSpace tham khảo trải nghiệm quản lý chi tiêu và lịch trình từ các ứng dụng sau.": "UniSpace draws inspiration for expense tracking and scheduling from the following apps.",
    "Cảm hứng cho Smart Expense & Smart Schedule": "Inspiration for Smart Expense & Smart Schedule",
    "Tham khảo ý tưởng quản lý thu chi (Smart Expense)": "Expense tracking reference (Smart Expense)",
    "Tham khảo ý tưởng lịch trình & kế hoạch (Smart Schedule)": "Schedule & planner reference (Smart Schedule)",
    "Xóa toàn bộ dữ liệu": "Clear All Data",
    "Xóa ví": "Delete wallet",
    "Chưa có dữ liệu chi tiêu tháng này": "No expense data this month",
    "Thêm giao dịch chi tiêu để xem biểu đồ phân bổ theo danh mục.": "Add an expense transaction to view the category breakdown chart."
  };

  // Tạo bảng ngược EN -> VI không bị ghi đè ngẫu nhiên bởi các cụm đồng nghĩa
  const enToVi = {};
  Object.entries(viToEn).forEach(([vi, en]) => {
    if (!Object.prototype.hasOwnProperty.call(enToVi, en)) {
      enToVi[en] = vi;
    }
  });
  Object.assign(enToVi, {
    'Home': 'Trang chủ',
    'Smart Expense': 'Quản lý chi tiêu',
    'Smart Schedule': 'Lịch trình thông minh',
    'Contact': 'Liên hệ',
    'Financial Overview': 'Tổng quan tài chính',
    'Work Overview': 'Tổng quan công việc',
    'Study Overview': 'Tổng quan học tập',
    'Upcoming Events': 'Sự kiện sắp tới',
    'Productivity': 'Năng suất',
    'Note Manager': 'Quản lý ghi chú',
    'Smart Calculator': 'Máy tính thông minh',
    'Add Transaction': 'Thêm giao dịch',
    'Add Schedule': 'Thêm lịch',
    'Add Task': 'Thêm công việc',
    'Add Note': 'Thêm ghi chú',
    'Group Expense': 'Chi tiêu nhóm',
    'Open Calculator': 'Mở máy tính',
    'Theme Gallery': 'Bộ sưu tập giao diện',
    'Reset Demo Data': 'Đặt lại dữ liệu demo',
    'Details →': 'Chi tiết →',
    'Open Schedule →': 'Mở Schedule →',
    'View all →': 'Xem tất cả →',
    'Today': 'Hôm nay',
    'Quick split': 'Chia tiền nhanh',
    'Change name / sign in': 'Đổi tên / đăng nhập',
    'Demo sign-in': 'Đăng nhập demo',
    'Sign in': 'Đăng nhập',
    'Your name': 'Tên của bạn',
    'Password': 'Mật khẩu',
    'Enter a display name': 'Nhập tên hiển thị',
    'Enter a password': 'Nhập mật khẩu',
    'Continue': 'Tiếp tục',
    'Date': 'Ngày',
    'Note': 'Ghi chú',
    'Category': 'Danh mục',
    'Work': 'Công việc',
    'Study': 'Học tập',
    'Meeting': 'Cuộc họp',
    'Class': 'Lịch học',
    'Deliverable': 'Việc cần nộp',
    'Assignment': 'Bài tập',
    'Appointment': 'Lịch hẹn',
    'Exam': 'Thi cử',
    'Project': 'Dự án',
    'Subject': 'Môn học',
    'Current balance': 'Tổng số dư hiện tại',
    'Income this month': 'Thu tháng này',
    'Expenses this month': 'Chi tháng này',
    'Edit': 'Sửa',
    'Sun': 'Chủ nhật'
  });

  let lang = readStorage(KEY, 'vi') === 'en' ? 'en' : 'vi';
  let applying = false;

  function translateValue(value, target) {
    const trimmed = value.trim();
    if (!trimmed) return value;
    const dict = target === 'en' ? viToEn : enToVi;
    let translated = dict[trimmed];

    if (!translated && target === 'en') {
      const dynamicTranslations = [
        [/^(\d+) sự kiện$/, '$1 events'],
        [/^Đã dùng (.+)$/, 'Used $1'],
        [/^Đã hoàn thành (\d+)\/(\d+) công việc$/, '$1 of $2 tasks completed'],
        [/^Bạn đã hoàn thành (\d+) lịch trình hôm nay!$/, 'You completed $1 event(s) today!'],
        [/^Còn 1 ngày$/, '1 day left'],
        [/^Còn (\d+) ngày$/, '$1 days left']
      ];
      const rule = dynamicTranslations.find(([pattern]) => pattern.test(trimmed));
      if (trimmed === '1 sự kiện') {
        translated = '1 event';
      } else if (rule) {
        translated = trimmed.replace(rule[0], rule[1]);
      } else {
        let next = trimmed;
        if (next.startsWith('Hôm nay • ')) next = next.replace('Hôm nay • ', 'Today • ');
        else if (next.startsWith('Ngày mai • ')) next = next.replace('Ngày mai • ', 'Tomorrow • ');
        else if (/^Thứ [2-7] • /.test(next)) next = next.replace(/^Thứ ([2-7]) • /, (_, day) => ({ 2: 'Mon', 3: 'Tue', 4: 'Wed', 5: 'Thu', 6: 'Fri', 7: 'Sat' })[day] + ' • ');
        else if (/^Chủ [nN]hật • /.test(next)) next = next.replace(/^Chủ [nN]hật • /, 'Sun • ');
        if (next.includes('Cả ngày')) next = next.replace(/Cả ngày/g, 'All day');
        if (next !== trimmed) translated = next;
      }
    } else if (!translated && target === 'vi') {
      const dynamicTranslations = [
        [/^(\d+) events$/, '$1 sự kiện'],
        [/^Used (.+)$/, 'Đã dùng $1'],
        [/^(\d+) of (\d+) tasks completed$/, 'Đã hoàn thành $1/$2 công việc'],
        [/^You completed (\d+) event\(s\) today!$/, 'Bạn đã hoàn thành $1 lịch trình hôm nay!'],
        [/^1 day left$/, 'Còn 1 ngày'],
        [/^(\d+) days left$/, 'Còn $1 ngày']
      ];
      const rule = dynamicTranslations.find(([pattern]) => pattern.test(trimmed));
      if (trimmed === '1 event') {
        translated = '1 sự kiện';
      } else if (rule) {
        translated = trimmed.replace(rule[0], rule[1]);
      } else {
        let next = trimmed;
        if (next.startsWith('Today • ')) next = next.replace('Today • ', 'Hôm nay • ');
        else if (next.startsWith('Tomorrow • ')) next = next.replace('Tomorrow • ', 'Ngày mai • ');
        else if (/^(Mon|Tue|Wed|Thu|Fri|Sat) • /.test(next)) next = next.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat) • /, (_, day) => ({ Mon: 'Thứ 2', Tue: 'Thứ 3', Wed: 'Thứ 4', Thu: 'Thứ 5', Fri: 'Thứ 6', Sat: 'Thứ 7' })[day] + ' • ');
        else if (next.startsWith('Sun • ')) next = next.replace('Sun • ', 'Chủ nhật • ');
        if (next.includes('All day')) next = next.replace(/All day/g, 'Cả ngày');
        if (next !== trimmed) translated = next;
      }
    }

    if (!translated) return value;
    return value.replace(trimmed, translated);
  }

  function shouldSkipElement(el) {
    if (!el) return true;
    if (/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/i.test(el.tagName)) return true;
    if (el.closest('[data-i18n-ignore]')) return true;
    if (el.closest(USER_CONTENT_SEL)) return true;
    return false;
  }

  function translateNode(node) {
    if (!node || applying) return;
    applying = true;
    try {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
        acceptNode: function (textNode) {
          if (!textNode.nodeValue || !textNode.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (shouldSkipElement(textNode.parentElement)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach(n => {
        const nextVal = translateValue(n.nodeValue, lang);
        if (nextVal !== n.nodeValue) n.nodeValue = nextVal;
      });

      const elements = node.nodeType === 1 ? [node, ...node.querySelectorAll('*')] : [];
      elements.forEach(el => {
        if (shouldSkipElement(el)) return;
        ['placeholder', 'title', 'aria-label'].forEach(attr => {
          if (el.hasAttribute(attr)) {
            const cur = el.getAttribute(attr);
            const nextVal = translateValue(cur, lang);
            if (nextVal !== cur) el.setAttribute(attr, nextVal);
          }
        });
      });
    } finally {
      applying = false;
    }
  }

  function setLanguage(next, persist) {
    lang = next === 'en' ? 'en' : 'vi';
    document.documentElement.lang = lang;
    if (persist !== false) writeStorage(KEY, lang);
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => {
      btn.textContent = lang === 'vi' ? 'EN' : 'VI';
      btn.title = lang === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt';
      btn.setAttribute('aria-label', btn.title);
    });
    translateNode(document.documentElement);
    document.dispatchEvent(new CustomEvent('unispace:languagechange', { detail: { language: lang } }));
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => btn.addEventListener('click', () => setLanguage(lang === 'vi' ? 'en' : 'vi')));

    // Dịch nội dung được render động (Dashboard, Expense, Schedule, UniBot...)
    const observer = new MutationObserver(records => {
      if (applying) return;
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            if (lang !== 'en') return;
            if (!node.nodeValue || !node.nodeValue.trim() || shouldSkipElement(node.parentElement)) return;
            applying = true;
            try {
              const nextVal = translateValue(node.nodeValue, lang);
              if (nextVal !== node.nodeValue) node.nodeValue = nextVal;
            } finally {
              applying = false;
            }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (lang === 'en' || node.hasAttribute('data-i18n') || node.querySelector('[data-i18n]')) {
              translateNode(node);
            }
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setLanguage(lang, false);

    // Sao chép số liên hệ dùng chung ở footer
    document.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-copy-phone]');
      if (!btn) return;
      const phone = '0378119474';
      const done = () => window.toast ? toast(lang === 'en' ? 'Phone number copied.' : 'Đã sao chép số điện thoại.') : null;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(phone).then(done).catch(() => copyFallback(phone, done));
      else copyFallback(phone, done);
    });
  });

  function copyFallback(text, done) {
    const input = document.createElement('textarea'); input.value = text;
    input.style.position = 'fixed'; input.style.opacity = '0'; document.body.appendChild(input); input.select();
    try { document.execCommand('copy'); done(); } catch (e) { if (window.toast) toast(text); }
    input.remove();
  }
})();
