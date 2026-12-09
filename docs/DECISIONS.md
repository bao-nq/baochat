# DECISIONS — CÁC QUYẾT ĐỊNH KIẾN TRÚC & KỸ THUẬT

## Quyết định 1: Lựa chọn kiến trúc Modular Monolith thay vì Microservices
- **Bối cảnh:** Dự án cần phát triển ứng dụng chat realtime gồm xác thực, quản lý người dùng, hội thoại, tin nhắn và socket.
- **Lý do lựa chọn:**
  - Tiết kiệm tài nguyên máy tính vượt trội (chỉ chạy 1 JVM instance, tiêu thụ khoảng 250MB - 350MB RAM so với 2GB+ của hệ thống microservices).
  - Không có độ trễ mạng liên dịch vụ (network latency).
  - Dễ dàng quản lý transaction database ACID nhất quán.
  - Vẫn đảm bảo tính module hóa cao (Domain-driven packaging), sẵn sàng phân tách khi quy mô yêu cầu.

## Quyết định 2: Hỗ trợ Dual-Profile (H2 MySQL-compatibility & MySQL 8)
- **Bối cảnh:** Người dùng yêu cầu thực hiện dự án "tiết kiệm tài nguyên máy tính nhất có thể". Chạy một daemon MySQL server liên tục ngốn nhiều RAM và CPU nền.
- **Lý do lựa chọn:**
  - Ở profile mặc định `dev`: Ứng dụng kích hoạt H2 in-memory với chế độ `MODE=MySQL;DATABASE_TO_LOWER=TRUE`. Flyway vẫn chạy các file migration `.sql` của MySQL bình thường. Khi tắt app, không có bất kỳ tiến trình nền nào tiêu tốn RAM của máy tính.
  - Ở profile `prod` / `docker`: Chuyển sang MySQL 8 thông qua biến môi trường hoặc Docker Compose khi triển khai chính thức.

## Quyết định 3: Lựa chọn Zustand & Tailwind CSS cho Frontend
- **Bối cảnh:** Cần một giao diện chat realtime mượt mà, responsive, phản hồi tức thời.
- **Lý do lựa chọn:**
  - Zustand nhẹ hơn Redux gấp 30 lần (<1KB gzipped), không cần boilerplate phức tạp, quản lý state xác thực và tin nhắn realtime tức thì.
  - Tailwind CSS loại bỏ CSS thừa khi build, giảm dung lượng tải trang xuống mức thấp nhất, không phụ thuộc thư viện UI cồng kềnh.
