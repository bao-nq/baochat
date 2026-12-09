# PROJECT STATUS — TRẠNG THÁI DỰ ÁN WEB CHAT REALTIME

## 1. Thông tin chung
- **Tên dự án:** Web Chat Realtime (Ứng dụng nhắn tin tức thời)
- **Kiến trúc:** Modular Monolith (Spring Boot 3.2.4 + Java 21 + React 18 + TypeScript + Tailwind CSS)
- **Ngày cập nhật:** 2026-12-09

---

## 2. Tiến độ tổng quan các Phase

| Phase | Tên giai đoạn | Trạng thái | Ghi chú |
|---|---|---|---|
| **Phase 1** | Khởi tạo dự án & Môi trường | Hoàn thành (trừ Git CLI) | Đã cài JDK 21, Maven 3.9.9, Node 22 LTS và cấu trúc backend/frontend |
| **Phase 2** | Database & Flyway Migrations | Hoàn thành | Flyway V1–V4 chạy thành công, `ddl-auto=validate` đạt |
| **Phase 3** | Authentication & Security (JWT) | Hoàn thành | Register, Login, BCrypt, JWT Filter, `/auth/me`, xử lý lỗi chuẩn |
| **Phase 4** | User Management & Search | Hoàn thành | Search phân trang, xem chi tiết, cập nhật hồ sơ cá nhân |
| **Phase 5** | Conversation Management (Direct) | Hoàn thành | Tạo/lấy chat 1-1, chống trùng, kiểm tra membership chống IDOR |
| **Phase 6** | Message Management & History | Hoàn thành | Lưu tin nhắn, phân trang lịch sử ổn định, đánh dấu đã đọc |
| **Phase 7** | WebSocket STOMP Realtime | Hoàn thành | `/ws` SockJS+STOMP, xác thực JWT CONNECT, kiểm tra SUBSCRIBE, presence & read events |
| **Phase 8** | Frontend (React + TypeScript + Tailwind) | Hoàn thành | Đăng nhập, Đăng ký, Chat responsive, Tìm user, Hồ sơ, Cài đặt, 9/9 Vitest pass |
| **Phase 9** | Tích hợp & Kiểm thử tổng thể | Hoàn thành | 14/14 backend tests + kiểm thử live REST & SockJS STOMP giữa 2 client pass |
| **Phase 10** | Docker & Triển khai | Hoàn thành phần cấu hình | Đã tạo `frontend/Dockerfile`, `nginx.conf`, cập nhật `docker-compose.yml` (chưa chạy Docker thực tế do máy chưa cài Docker) |
| **Phase 11** | Tính năng nâng cao | Chờ triển khai | Group chat, upload ảnh/file, typing indicator, sửa/xóa tin nhắn, v.v. |

---

## 3. Hạn chế môi trường ghi nhận
- Máy hiện tại chưa cài đặt `git` CLI, Docker Desktop và công cụ `chrome_devtools` MCP nên chưa chạy `docker compose up` và kiểm thử UI tự động trên trình duyệt Chrome.
- Đã kiểm thử thực tế bằng cách chạy song song backend Spring Boot (`localhost:8080`) và frontend Vite (`localhost:5173`), kiểm tra HTML phục vụ và luồng REST + WebSocket SockJS/STOMP end-to-end.

---

## 4. Kế hoạch tiếp theo
- Chạy `docker compose up -d --build` trên máy có Docker để kiểm tra chạy trên MySQL 8 từ môi trường sạch.
- Triển khai các tính năng nâng cao ở Phase 11 khi có nhu cầu mở rộng (Typing indicator, sửa/xóa tin nhắn, chat nhóm, upload ảnh).
