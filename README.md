# WEB CHAT REALTIME

Ứng dụng nhắn tin tức thời theo kiến trúc **Modular Monolith** sử dụng **Spring Boot 3 (Java 21)**, **WebSocket STOMP**, **MySQL 8 / Flyway** và **React + TypeScript + Tailwind CSS**.

---

## Tính năng MVP đã hoàn thành

- Đăng ký, đăng nhập và xác thực phiên bằng JWT + BCrypt.
- Xem và cập nhật hồ sơ cá nhân (`displayName`, `avatarUrl`), cài đặt giao diện cơ bản (Dark Mode, Enter để gửi, hiển thị gọn).
- Tìm kiếm người dùng theo username hoặc tên hiển thị (có phân trang).
- Tạo cuộc trò chuyện riêng tư 1-1 (tự động chống tạo trùng và kiểm tra quyền thành viên chống IDOR).
- Nhắn tin realtime qua WebSocket STOMP + SockJS fallback, lưu tin nhắn bền vững vào database trước khi phát tới người nhận.
- Tải lịch sử tin nhắn phân trang, trạng thái online/offline theo thời gian thực và trạng thái đã đọc (`Đã xem`).
- Giao diện 100% tiếng Việt, responsive trên desktop, tablet và mobile.

---

## Cấu trúc thư mục

- `backend/` — Spring Boot 3 Modular Monolith (`auth`, `user`, `conversation`, `message`, `websocket`, `security`, `exception`, `common`).
- `frontend/` — React 18 + TypeScript + Vite + Tailwind CSS + Zustand + STOMP.js.
- `docs/` — Tài liệu kiến trúc, database, API, nhật ký phát triển và trạng thái dự án.
- `docker-compose.yml` — Cấu hình chạy trọn bộ MySQL 8 + Backend + Frontend Nginx.

---

## Hướng dẫn chạy Local (Không cần cài MySQL rời)

Backend mặc định dùng profile `dev` với H2 chế độ tương thích MySQL (`MODE=MySQL;DATABASE_TO_LOWER=TRUE`) và tự chạy Flyway migrations (`V1`–`V4`).

### 1. Chạy Backend (Java 21 + Maven)

```bash
cd backend
mvn spring-boot:run
```

Backend chạy tại `http://localhost:8080` (health check: `GET http://localhost:8080/api/v1/health`).

### 2. Chạy Frontend (Node.js LTS + npm)

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy tại `http://localhost:5173`.

---

## Chạy bằng Docker Compose (MySQL 8 + Backend + Frontend)

1. Sao chép file cấu hình mẫu:

```bash
cp .env.example .env
```

2. Chỉnh sửa `JWT_SECRET` và mật khẩu trong `.env` nếu cần, sau đó khởi chạy:

```bash
docker compose up -d --build
```

Sau khi các container healthy:
- Giao diện web: `http://localhost:5173`
- Backend API: `http://localhost:8080/api/v1`

---

## Chạy kiểm thử

### Backend (JUnit 5 + MockMvc + WebSocket STOMP Integration Test)

```bash
cd backend
mvn test
```

### Frontend (Vitest + React Testing Library + TypeScript Build)

```bash
cd frontend
npm test
npm run build
```

---

## Tài liệu chi tiết

- [Đặc tả dự án gốc](README_Realtime_Chat_AI_Agent_VI.md)
- [Kiến trúc hệ thống](docs/ARCHITECTURE.md)
- [Thiết kế cơ sở dữ liệu](docs/DATABASE.md)
- [Tài liệu REST & WebSocket API](docs/API_DOCUMENTATION.md)
- [Trạng thái dự án](docs/PROJECT_STATUS.md)
- [Nhật ký phát triển](docs/DEVELOPMENT_LOG.md)
- [Quyết định kỹ thuật](docs/DECISIONS.md)
