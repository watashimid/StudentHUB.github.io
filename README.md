# UniSpace — Personal Work & Life Hub

UniSpace là ứng dụng web quản lý công việc và cuộc sống cá nhân bằng HTML, CSS và JavaScript thuần. Dự án gồm 4 trang chính, hỗ trợ giao diện desktop/mobile, Light/Dark mode và đổi ngôn ngữ VI/EN.

## 1. Cách chạy dự án

### Chạy bằng VS Code Live Server (khuyến nghị)

1. Mở thư mục `UniSpaceV4` bằng VS Code.
2. Cài extension **Live Server** nếu máy chưa có.
3. Chuột phải vào `index.html` → **Open with Live Server**.
4. Trình duyệt sẽ mở trang Dashboard tại địa chỉ dạng `http://127.0.0.1:5500/index.html`.

Có thể mở trực tiếp `index.html` bằng trình duyệt, nhưng Live Server được khuyến nghị vì các trang và tính năng tải tài nguyên ổn định hơn.

### Yêu cầu

- Trình duyệt hiện đại: Chrome, Edge hoặc Firefox.
- Không cần cài Node.js hoặc backend.
- Cần Internet để tải Chart.js và SheetJS từ CDN. Các chức năng cốt lõi vẫn chạy bằng JavaScript thuần nếu CDN không khả dụng.

## 2. Các trang chính

| Trang | Chức năng chính |
| --- | --- |
| `index.html` | Dashboard tổng quan, thao tác nhanh, tài chính, lịch trình, công việc, ghi chú và năng suất |
| `expense.html` | Quản lý thu chi, ngân sách, danh mục, chi tiêu nhóm, báo cáo và ví |
| `schedule.html` | Lịch tháng, tuần, ngày, agenda, công việc/deadline và import/export Excel |
| `lien_he.html` | Hồ sơ cá nhân, thông tin liên hệ, kỹ năng, học vấn và form góp ý |

Thanh điều hướng ở mỗi trang có các nút:

- **Theme**: mở Theme Gallery.
- **UniBot**: mở chatbot hỗ trợ thao tác nhanh.
- **EN/VI**: đổi ngôn ngữ.
- **Avatar**: đổi tên/demo login, mở Theme Gallery hoặc reset dữ liệu.
- **Menu**: mở dropdown điều hướng và submenu **Thêm nhanh** trên màn hình nhỏ.

## 3. Dashboard — `index.html`

Dashboard tổng hợp dữ liệu từ các trang khác.

### Tổng quan tài chính

- Hiển thị tổng số dư, thu/chi tháng này và ngân sách còn lại.
- Hiển thị tiến độ ngân sách, danh mục chi tiêu nhiều nhất và biểu đồ tài chính.
- Danh sách giao dịch gần đây giúp xem nhanh các khoản phát sinh.

### Tổng quan công việc

- Cuộc hẹn tiếp theo.
- Lịch hẹn hôm nay.
- Lịch trình sắp tới.
- Lối tắt mở Smart Schedule.

### Việc cần làm & Deadline

- Hiển thị công việc chưa hoàn thành theo deadline.
- Có thể đánh dấu hoàn thành trực tiếp.
- Hiển thị tiến độ hoàn thành công việc.

### Ghi chú và năng suất

- Tạo, sửa và xóa ghi chú.
- Năng suất được gộp trong cùng card với ghi chú.
- Hiển thị tỷ lệ hoàn thành, số việc đã xong/còn lại và việc vừa hoàn thành.

### Thao tác nhanh

Các nút trên Dashboard hỗ trợ tạo nhanh:

- Giao dịch.
- Lịch trình.
- Công việc.
- Ghi chú.
- Chi tiêu nhóm.

## 4. Smart Expense — `expense.html`

### Giao dịch

- Thêm, sửa, xóa và sao chép giao dịch.
- Chọn loại **Chi tiêu** hoặc **Thu nhập**.
- Nhập tên, số tiền, ngày, danh mục, ví, ghi chú và tags.
- Lọc giao dịch theo loại, danh mục, ví hoặc từ khóa.

### Ngân sách

- Tạo ngân sách theo tháng và danh mục.
- Theo dõi số đã chi, giới hạn và trạng thái vượt ngân sách.
- Có thể sửa hoặc xóa ngân sách.

### Danh mục

- Tạo danh mục thu hoặc chi với tên, icon và màu riêng.
- Không thể xóa danh mục đang được giao dịch sử dụng; hãy đổi danh mục của giao dịch trước.

### Group Expense

- Tạo nhóm với ít nhất 2 thành viên.
- Thêm khoản chi chung, chọn người thanh toán và cách chia:
  - Chia đều.
  - Chia theo tỷ lệ.
  - Chia theo số tiền tùy chỉnh.
- Hiển thị danh sách thành viên, khoản chi và gợi ý thanh toán/settlement.

### Báo cáo

- Chi tiêu theo danh mục.
- Thu và chi theo tháng.
- Dòng tiền theo thời gian.
- Biểu đồ dùng Chart.js khi có kết nối CDN.

### Ví

- Thêm ví/tài khoản và đặt ví mặc định.
- Số dư được tính từ các giao dịch thuộc ví.
- Giao dịch mới có thể chọn ví cần ghi vào.

### Import / Export Excel

- **Export Excel** xuất dữ liệu giao dịch.
- **Import Excel** đọc file `.xlsx`/`.xls`, hiển thị bản xem trước và yêu cầu xác nhận trước khi lưu.
- Cần kết nối Internet để tải SheetJS.

## 5. Smart Schedule — `schedule.html`

### Chế độ xem

- **Day**: lịch theo ngày.
- **Week**: lịch 7 ngày.
- **Month**: lịch tháng.
- **Agenda**: danh sách sự kiện theo ngày.

Lịch có thể cuộn chuột trực tiếp trong vùng calendar. Lịch trình đã qua vẫn giữ màu sắc để dễ phân biệt.

### Tạo và sửa lịch trình

- Bấm **Create** để tạo sự kiện.
- Bấm vào ô trống trong lịch để tạo sự kiện tại giờ đó.
- Bấm vào sự kiện để mở panel chi tiết bên cạnh lịch.
- Panel chi tiết có nút **Sửa**, **Sao chép** và **Xóa**.
- Sự kiện hỗ trợ loại, ngày, giờ, cả ngày, địa điểm, mô tả, màu, nhắc nhở và lặp lại.

### Công việc / Deadline

- Thêm công việc trong sidebar **Task Manager**.
- Đánh dấu hoàn thành hoặc xóa công việc.
- Công việc có tên, deadline, mức ưu tiên và môn/dự án.

### Kéo thả và sao chép

- Kéo sự kiện để đổi giờ/ngày.
- Giữ `Ctrl` khi kéo một sự kiện để sao chép sang ngày khác.
- Giữ `Ctrl` khi kéo tiêu đề ngày hoặc ô ngày để sao chép toàn bộ lịch của ngày nguồn.
- Khi sao chép nguyên ngày, các sự kiện và công việc trong ngày được tạo bản mới; công việc được đặt lại trạng thái chưa hoàn thành.

### Phím tắt

| Phím | Chức năng |
| --- | --- |
| `N` | Tạo sự kiện mới |
| `T` | Quay về hôm nay |
| `D` | Chuyển sang Day |
| `W` | Chuyển sang Week |
| `M` | Chuyển sang Month |
| `Esc` | Đóng cửa sổ/modal |

Các phím tắt không hoạt động khi đang nhập trong ô input/textarea/select hoặc khi modal đang mở.

### Import / Export lịch

- **Export Excel** xuất sự kiện và công việc.
- **Import Excel** xem trước dữ liệu và xác nhận trước khi lưu.
- Cần kết nối Internet để tải SheetJS.

## 6. Liên hệ — `lien_he.html`

- Hiển thị hồ sơ cá nhân Lương Thị Mai Linh.
- Các mục liên hệ được trình bày dạng bullet-button:
  - Điện thoại.
  - Email.
  - Facebook.
  - Thành phố/địa phương.
- Nút **In / Lưu PDF** dùng chức năng in của trình duyệt.
- Form **Góp ý và hỗ trợ**:
  - Nếu EmailJS chưa được cấu hình, form sẽ mở ứng dụng email mặc định.
  - Nếu đã cấu hình EmailJS trong `js/email-config.js`, form sẽ gửi trực tiếp qua EmailJS.

## 7. Giao diện và thiết bị

- Responsive cho desktop, tablet và mobile.
- Menu mobile nằm ngay dưới nút **Menu** và có submenu **Thêm nhanh**.
- Hỗ trợ Light, Dark và các theme màu khác trong Theme Gallery.
- Giao diện lịch, thu chi và các card giữ màu theo theme thay vì chuyển toàn bộ sang grayscale.
- Các nút và khoảng cách được tối ưu để dễ thao tác trên màn hình nhỏ.

## 8. Ngôn ngữ

- Dùng nút **EN/VI** ở thanh điều hướng để đổi ngôn ngữ.
- Lựa chọn ngôn ngữ được lưu trong `localStorage`.
- Một số nội dung dữ liệu demo có thể được dịch theo từ điển trong `js/i18n.js`.

## 9. Dữ liệu và lưu trữ

Dữ liệu ứng dụng được lưu trong `localStorage` của trình duyệt, gồm:

- Giao dịch, ví và ngân sách.
- Danh mục.
- Chi tiêu nhóm.
- Sự kiện và công việc.
- Ghi chú.
- Theme và ngôn ngữ.
- Tên người dùng/demo login.

Mỗi trình duyệt hoặc profile sẽ có một bộ dữ liệu riêng. Xóa dữ liệu trang web trong trình duyệt cũng sẽ xóa dữ liệu UniSpace.

### Reset dữ liệu demo

Mở menu avatar → **Reset Demo Data** để khôi phục dữ liệu mẫu ban đầu. Hành động này thay thế dữ liệu hiện tại, nên cần cân nhắc trước khi reset.

## 10. UniBot

Nút chat ở thanh điều hướng mở UniBot. Bot hỗ trợ:

- Hướng dẫn mở các trang.
- Tạo giao dịch, lịch trình hoặc công việc bằng lệnh nhanh.
- Xem số dư, lịch hôm nay và công việc sắp tới.
- Hỗ trợ nhập dữ liệu theo từng bước.

Các lệnh phổ biến gồm `/expense`, `/schedule`, `/today`, `/balance`, `/upcoming`.

## 11. Cấu trúc thư mục

```text
UniSpaceV4/
├── index.html
├── expense.html
├── schedule.html
├── lien_he.html
├── README.md
├── assets/
│   └── avatar.webp
├── css/
│   ├── themes.css
│   ├── responsive.css
│   ├── mono.css
│   ├── index.css
│   ├── expense.css
│   ├── schedule.css
│   └── lien_he.css
└── js/
    ├── storage.js
    ├── role.js
    ├── theme.js
    ├── i18n.js
    ├── main.js
    ├── expense.js
    ├── schedule.js
    ├── chatbot.js
    ├── excel.js
    ├── email-config.js
    └── contact.js
```

## 12. Lưu ý khi phát triển

- Không cần build hoặc compile.
- Khi sửa giao diện, ưu tiên kiểm tra cả desktop và mobile.
- Các theme được khai báo trong `css/themes.css`.
- Responsive chung nằm trong `css/responsive.css`.
- `css/mono.css` chứa hiệu chỉnh giao diện mono/compact.
- Dữ liệu demo và helper dùng chung nằm trong `js/storage.js`.
- Nếu CDN Chart.js hoặc SheetJS không tải được:
  - Dashboard/Expense vẫn hiển thị số liệu cơ bản.
  - Biểu đồ hoặc chức năng Excel có thể không hoạt động đầy đủ.

## 13. Khắc phục sự cố

### Trang không hiển thị đúng

- Dùng Live Server thay vì mở file trực tiếp.
- Kiểm tra đường dẫn `css/` và `js/` không bị đổi tên.
- Hard refresh trình duyệt: `Ctrl + F5`.

### Dữ liệu không lưu

- Kiểm tra trình duyệt không đang ở chế độ private/incognito.
- Không chặn `localStorage`.
- Thử reset dữ liệu demo nếu dữ liệu cũ bị lỗi.

### Biểu đồ hoặc Excel không hoạt động

- Kiểm tra kết nối Internet.
- Kiểm tra trình duyệt không chặn CDN.
- Nếu CDN không tải được, các chức năng nhập/xem dữ liệu cơ bản vẫn có thể dùng.

### Menu mobile không mở

- Kiểm tra `js/theme.js` được tải.
- Hard refresh để xóa cache CSS/JS cũ.
