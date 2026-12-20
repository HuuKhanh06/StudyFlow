# StudyFlow
StudyFlow is a personal learning management system integrating business analysis, software engineering, database management, data analytics, AI and continuous learning through real-world academic applications.

## Bản mẫu 0.1.0

React, TypeScript, Vite. Dùng Node 24 và chạy lần lượt `npm ci`, `npm test`, `npm run build`, `npm run dev`. Kiểm tra repo bằng `node tools/check.mjs`.

Dữ liệu giả lập được tạo theo ngày Việt Nam khi mở lần đầu. Mỗi trình duyệt và tên miền có bộ dữ liệu riêng tại localStorage (`studyflow.demo.v1`). Đặt lại bản mẫu sẽ thay toàn bộ thay đổi của bản demo. Không nhập dữ liệu thật, liên kết lớp riêng hoặc khóa dịch vụ. Không có đăng nhập hay đồng bộ với Sites.

### Nghiệm thu trong 15 phút

1. Chọn một việc đang làm, ghi lại phần trăm, đổi hạn sang ngày mai và lưu.
2. Tải lại, chọn ngày mai và kiểm tra tiến độ. Đánh dấu xong rồi kiểm tra bộ lọc Hoàn thành.
3. Tạo một ghi chú mẫu trong học phần và kiểm tra ghi chú không xuất hiện trong danh sách việc.
4. Kiểm tra menu, lịch tuần và hộp sửa ở chiều rộng 375 px.

### Triển khai dự kiến

Vercel dùng Vite, thư mục gốc ./, lệnh npm run build và đầu ra dist. Không cần biến môi trường. Chỉ triển khai sau khi duyệt thay đổi. Khi cần quay lại, hoàn tác PR hoặc dùng bản triển khai tốt trước đó.

Sau khi nghiệm thu giao diện, đánh giá API Django REST Framework và PostgreSQL trên một dự án Supabase riêng, có xác thực và kiểm tra phân quyền trước khi dùng dữ liệu thật.
