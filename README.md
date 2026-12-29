# Tuấn Nghĩa & Ngọc Hà

Dùng Node.js 20 trở lên, mở terminal tại thư mục có package.json, chạy npm start và mở http://127.0.0.1:3217. Không cần tải thư viện. Có thể chạy node server.js trực tiếp. Khi cần xem thử trên Windows, nhấp đúp Mo-thiep.cmd và giữ cửa sổ máy chủ mở.

- Ví dụ đường dẫn riêng cho khách nhà gái http://127.0.0.1:3217/?khach=Anh+Minh&nha=gai
- Đổi nha=gai sang nha=trai để chọn sẵn nhà trai. Thay địa chỉ máy cục bộ bằng tên miền sau khi triển khai.
- Sửa giờ ăn nhà trai, ngày giờ nhà gái và các liên kết bản đồ tại public/index.html. Bản đồ hiện tìm theo thôn. Nếu đổi giờ lễ, cập nhật cả public/app.js và public/le-cuoi.ics (giờ UTC).

- Mở trực tiếp file HTML không chạy được chức năng lưu phản hồi.

## Sổ lời chúc

Mở /loi-chuc bằng cách gõ trực tiếp sau tên miền. Chỉ cần mật khẩu. Phiên đăng nhập kéo dài tối đa 8 giờ hoặc đến khi đăng xuất hay khởi động lại máy chủ. Mật khẩu nằm trong mat-khau.txt cạnh server.js, tự tạo khi chạy lần đầu. Có thể đặt WISH_PASSWORD trong biến môi trường để thay thế. Dùng HTTPS khi đưa lên mạng. Không chia sẻ mật khẩu, tệp .env hoặc phan-hoi.jsonl. Chỉ chạy máy chủ Node, không phục vụ công khai cả thư mục dự án.

## Kết nối Supabase

Máy gốc đã có tệp .env. Chạy supabase.sql trong SQL Editor của dự án hfubidtuqspvwtuseusu, sau đó tải lại /loi-chuc. Nếu thấy chữ Supabase, trang đang đọc dữ liệu trực tuyến. Khi kết nối lỗi, phản hồi mới được lưu trong phan-hoi.jsonl. Những phản hồi có submission_id được gửi lại khi mở sổ hoặc khi có phản hồi tiếp theo. Mục Bản lưu trên máy hiển thị dữ liệu dự phòng.

Khi triển khai trên máy khác, dùng Node.js 22 và chuyển các giá trị NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, WISH_SERVER_TOKEN từ .env ở máy gốc vào biến môi trường riêng trên máy chủ. Tệp .env không nằm trong ZIP. WISH_SERVER_TOKEN phải khớp với mã băm trong SQL. Không đưa token, mật khẩu hay dữ liệu khách vào thư mục public. Đặt WISH_PASSWORD riêng dài tối thiểu 12 ký tự. Dùng HTTPS và ổ đĩa bền vững.
