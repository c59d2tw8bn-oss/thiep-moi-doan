# Thiệp mời kỷ niệm 14 năm HNIVC

Website tĩnh, không cần build step, được chuẩn bị cho GitHub Pages. Ngày sự kiện trong cấu hình là **13h00, thứ Bảy, 26/12/2026 (UTC+7)** tại **Tòa nhà D**. Trang không tự thêm lịch trình, dress code hay slogan chưa được xác nhận.

## Nội dung

- `index.html`, `styles.css`, `script.js`: website, giao diện mobile-first, mở thiệp hai cánh, lịch, đếm ngược, album ảnh vuốt/chạm phóng to và điều khiển nhạc.
- `assets/config.js`: cấu hình ngày giờ và URL Apps Script.
- `assets/dong-son-drum.svg`: họa tiết trống đồng vector tạo riêng cho giao diện.
- `assets/emblem.webp`, `assets/memory-*.webp`, `assets/music.mp3`: biểu trưng, 12 ảnh hoạt động nhận diện được trong bộ tư liệu và nhạc nền đã tối ưu. Brief nêu 13 ảnh hoạt động; hiện có 12 ảnh hoạt động riêng, 3 ảnh còn lại là ảnh chụp thiệp 13 năm cũ nên không đưa vào album.
- `google-apps-script/Code.gs`: endpoint RSVP tùy chọn để ghi vào Google Sheets.

## Bật RSVP với Google Sheets

RSVP hiện **chưa được kết nối**. Trang chỉ hiện trạng thái thành công khi Apps Script trả về `ok: true` và `saved: true`; nếu không nhận được xác nhận thì không báo đã lưu. Việc gửi biểu mẫu chưa thể kiểm chứng cho đến khi Ban tổ chức triển khai script thật.

1. Tạo một Google Sheet riêng cho danh sách RSVP. Giữ quyền truy cập của sheet ở mức chỉ Ban tổ chức.
2. Mở **Tiện ích mở rộng → Apps Script** trong sheet, thay mã bằng `google-apps-script/Code.gs`, rồi lưu.
3. Trong Apps Script, mở **Cài đặt dự án → Thuộc tính tập lệnh** và thêm `SPREADSHEET_ID`. Lấy ID từ phần giữa `/d/` và `/edit` trong URL của sheet. Không đưa ID này vào website.
4. Chạy `doGet` một lần trong trình biên tập nếu được yêu cầu cấp quyền; cấp quyền cho tài khoản Ban tổ chức.
5. Chọn **Triển khai → Bản triển khai mới → Ứng dụng web**. Chạy với tư cách tài khoản của bạn; chọn quyền truy cập cho mọi người vì khách mời không đăng nhập. URL `/exec` là endpoint nhận phản hồi công khai.
6. Sao chép URL triển khai `/exec` vào `rsvpEndpoint` trong `assets/config.js`. Không dùng URL thử nghiệm `/dev`.
7. Triển khai phiên bản mới của Apps Script sau mỗi lần sửa mã. Gửi một phản hồi thử và xác nhận hàng được ghi vào sheet. Endpoint chỉ nhận và ghi phản hồi; không có hàm công khai để đọc danh sách khách. Kết nối liên miền từ GitHub Pages cần được kiểm tra trên URL triển khai thật; nếu trình duyệt không cho phép đọc phản hồi, trang sẽ không báo đã lưu.

Form có trường honeypot, kiểm tra dữ liệu ở trình duyệt và Apps Script, giới hạn cơ bản theo mã thiết bị trong 10 phút, khóa ghi đồng thời và mã yêu cầu chống ghi trùng khi thử lại. Đây là biện pháp giảm spam mức cơ bản, không thay thế CAPTCHA hoặc backend có xác thực; Google Apps Script không cung cấp IP người gửi cho logic này.

## GitHub Pages

Trong repository, giữ GitHub Pages trỏ tới nhánh `main` và thư mục gốc `/`. Sau khi PR được duyệt và hợp nhất, GitHub Pages sẽ tự cập nhật; bản xem trước trên nhánh riêng không thay trang đang chạy. Nếu cần cập nhật riêng một phần, chỉnh `assets/config.js`, `index.html` hoặc các tệp tương ứng rồi commit.

## Ghi chú kiểm chứng

- Ngày, giờ, lịch tháng 12/2026 và countdown dùng cùng mốc `2026-12-26T13:00:00+07:00`.
- Album dùng các ảnh hoạt động có trong tư liệu; ảnh giữ nguyên tỉ lệ, không cắt khung mặt. Ảnh tải lười; album có thể vuốt trên màn hình cảm ứng.
- Nhạc chỉ bắt đầu sau thao tác mở thiệp để phù hợp giới hạn autoplay trên Safari/iPhone.
- Chưa kiểm chứng thiết bị thật, chưa triển khai Apps Script và chưa xác nhận RSVP ghi được vào Google Sheets.
