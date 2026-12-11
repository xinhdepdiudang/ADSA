# Tiến bộ của con trên aschool

Công cụ giúp phụ huynh xem điểm và thứ hạng của con qua các bài kiểm tra trên id.aschool.edu.vn: theo môn, loại bài thi (thi tháng và rà soát, đội tuyển, khảo sát năng lực tiếng Anh) và năm học. Không tính bài giữa kỳ, cuối kỳ.

**Trang hướng dẫn và nút cài đặt:** mở `index.html` (bản đăng trên GitHub Pages).

## Cách hoạt động

- Là một nút dấu trang (bookmarklet). Phụ huynh đăng nhập id.aschool.edu.vn như thường, rồi bấm nút.
- Mã chạy trong trình duyệt của phụ huynh, dùng phiên đăng nhập sẵn có để đọc trang Bài Kiểm Tra của từng con. Không hỏi mật khẩu, không gửi dữ liệu đi đâu. Chỉ tải thêm thư viện d3 từ cdn.jsdelivr.net để vẽ biểu đồ.
- Danh sách năm học đã đọc và thứ hạng các bài cũ được lưu tạm trong `localStorage` của trình duyệt để lần sau tải nhanh hơn.

## Các tệp

- `index.html`: trang hướng dẫn, đã nhúng sẵn mã nút.
- `app.js`: mã nguồn đầy đủ của nút.
- `app.min.js`: bản rút gọn của `app.js`.
