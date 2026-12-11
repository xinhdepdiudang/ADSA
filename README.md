# Xem điểm và bài về nhà trên aschool

Công cụ giúp phụ huynh xem điểm và thứ hạng của con qua các bài kiểm tra trên id.aschool.edu.vn: theo môn, loại bài thi (thi tháng và rà soát, thi học kỳ, đội tuyển, khảo sát năng lực tiếng Anh) và năm học. Có thêm màn hình **Bài về nhà**: bảng bài về nhà theo tuần của từng bé, lấy từ thông báo của lớp.

**Trang hướng dẫn và nút cài đặt:** mở `index.html` (bản đăng trên GitHub Pages).

## Cách hoạt động

- Là một nút dấu trang (bookmarklet). Phụ huynh đăng nhập id.aschool.edu.vn như thường, rồi bấm nút.
- Mã chạy trong trình duyệt của phụ huynh, dùng phiên đăng nhập sẵn có để đọc trang Bài Kiểm Tra và các thông báo của lớp dành cho từng con. Không hỏi mật khẩu, không gửi dữ liệu đi đâu. Chỉ tải thêm thư viện d3 (vẽ biểu đồ) và pdf.js (đọc file PDF nội dung tuần, chỉ khi mở Bài về nhà) từ cdn.jsdelivr.net.
- Danh sách năm học đã đọc và thứ hạng các bài cũ được lưu tạm trong `localStorage` của trình duyệt để lần sau tải nhanh hơn.

## Các tệp

- `index.html`: trang hướng dẫn, đã nhúng sẵn mã nút.
- `app.js`: mã nguồn đầy đủ của nút.
- `app.min.js`: bản rút gọn của `app.js`.
