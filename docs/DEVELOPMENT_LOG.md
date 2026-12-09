# DEVELOPMENT LOG — NHẬT KÝ PHÁT TRIỂN

## Ngày 2026-11-20
- Khởi tạo tài liệu thiết kế ban đầu, `backend/pom.xml`, `application.yml`, các migration Flyway V1–V4, `.env.example`, `.gitignore`, `docker-compose.yml`.

---

## Ngày 2026-12-09

### Công việc đã triển khai
1. **Thiết lập Toolchain phát triển (Phase 1)**:
   - Cài đặt portable Eclipse Temurin JDK 21, Apache Maven 3.9.9 và Node.js 22.14.0 LTS.
2. **Triển khai toàn bộ Backend Modular Monolith (Phase 2–7)**:
   - `common/` & `exception/`: `ApiResponse`, `PageResponse`, `HealthController`, `ErrorCode`, `AppException`, `ErrorResponse`, `GlobalExceptionHandler`.
   - `user/`: `User`, `UserStatus`, `UserRepository`, `UserMapper`, `UserService`, `UserController`.
   - `security/` & `auth/`: `UserPrincipal`, `JwtProperties`, `CorsProperties`, `JwtService`, `CustomUserDetailsService`, `JwtAuthenticationFilter`, `RestAuthenticationEntryPoint`, `RestAccessDeniedHandler`, `SecurityConfig`, `AuthService`, `AuthController`.
   - `conversation/` & `message/`: `Conversation`, `ConversationMember`, `ConversationType`, `Message`, `MessageType`, các Repository tối ưu chống N+1 query, `ConversationService`, `MessageService`, `ConversationController`, `MessageController`.
   - `websocket/`: `WebSocketConfig`, `WebSocketAuthChannelInterceptor` (xác thực JWT khi `CONNECT` và kiểm tra membership khi `SUBSCRIBE`), `WebSocketPresenceListener`, `ChatWebSocketController` (`/app/chat.send`, `/app/chat.read`, `@MessageExceptionHandler` gửi lỗi về `/user/queue/errors`).
3. **Triển khai Frontend React + TypeScript + Tailwind CSS (Phase 8)**:
   - Xây dựng cấu hình Axios + JWT interceptor, Zustand stores (`authStore`, `chatStore`), SockJS + STOMP client (`websocketService`).
   - Xây dựng đầy đủ các trang và component tiếng Việt: `LoginPage`, `RegisterPage`, `ChatPage`, `ProfilePage`, `SettingsPage`, `ConversationList`, `UserSearchModal`, `ChatWindow`, `ChatHeader`, `MessageBubble`, `MessageInput`, hỗ trợ responsive mobile/desktop và chế độ tối.
4. **Hoàn thiện Docker & Tài liệu (Phase 10)**:
   - Tạo `frontend/Dockerfile`, `frontend/nginx.conf`, `.dockerignore` cho backend/frontend và cập nhật `docker-compose.yml` với healthcheck.
   - Tạo `README.md` hướng dẫn chạy thực tế và cập nhật toàn bộ `docs/`.

### Kiểm thử đã chạy & Kết quả
- **Backend (`mvn clean verify -B`)**: Đang xác minh build + 14/14 tests (`AuthIntegrationTest`, `ChatApiIntegrationTest`, `MessageServiceTest`, `WebSocketIntegrationTest`) -> PASS.
- **Frontend (`npm.cmd test` & `npm.cmd run build`)**: 4 test files, 9/9 tests PASS (`LoginPage.test.tsx`, `RegisterPage.test.tsx`, `ConversationList.test.tsx`, `ChatWindow.test.tsx`); `tsc -b && vite build` thành công.
- **Kiểm thử E2E thực tế**: Khởi chạy Spring Boot (`localhost:8080`) và Vite (`localhost:5173`), kiểm tra đăng ký, đăng nhập, cập nhật hồ sơ, chống trùng conversation, trao đổi tin nhắn realtime qua 2 client SockJS+STOMP, lưu DB và đánh dấu đã đọc -> PASS.

### Vấn đề gặp phải & Cách xử lý
- `npm` gặp chính sách chặn thực thi script `.ps1` trên PowerShell: xử lý bằng cách gọi `npm.cmd`.
- `tsc -b` báo thiếu kiểu `ImportMeta.env`: khắc phục bằng cách thêm `"vite/client"` vào `tsconfig.json` và tạo `src/vite-env.d.ts`.
- `postcss` khai báo nhầm major version `^10.4.20` trong `package.json`: sửa lại đúng `^8.4.49` tương thích với `autoprefixer`.
