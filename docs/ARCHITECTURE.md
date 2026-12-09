# ARCHITECTURE — KIẾN TRÚC HỆ THỐNG

## 1. Triết lý kiến trúc: Modular Monolith
Dự án áp dụng mô hình **Modular Monolith** theo chỉ dẫn của Mục 2.6 và Mục 5 trong README:
- Toàn bộ backend chạy trong **một tiến trình (single process)** duy nhất, giúp tiết kiệm tối đa CPU, RAM và chi phí vận hành so với kiến trúc Microservices.
- Phân chia module nghiệp vụ rõ ràng (Domain-driven packaging): `auth`, `user`, `conversation`, `message`, `websocket`.
- Giao tiếp giữa các module thông qua Service Interface, không phụ thuộc lộn xộn, dễ bảo trì và dễ dàng trích xuất thành microservices sau này nếu cần.

```text
                    CLIENT LAYER
          (React 18 + TypeScript + Tailwind CSS)
                        |
          +-------------+-------------+
          |                           |
       REST API                   WebSocket
     (HTTP/HTTPS)                  (STOMP)
          |                           |
          +-------------+-------------+
                        |
              SPRING BOOT 3 (JAVA 21)
  +-------------------------------------------------+
  | Modular Monolith                                |
  |                                                 |
  |  [Security & JWT Filter]                        |
  |       |                                         |
  |  [Controllers] <---> [Services] <---> [Repos]   |
  |   - Auth              - Auth          - User    |
  |   - User              - User          - Convo   |
  |   - Conversation      - Conversation  - Member  |
  |   - Message           - Message       - Message |
  |   - WebSocket STOMP   - WebSocket               |
  +-------------------------------------------------+
                        |
              DATABASE LAYER (MySQL 8)
              Managed via Flyway Migrations
```

---

## 2. Tiết kiệm tài nguyên máy tính (Resource Efficiency Strategy)
1. **Connection Pooling nhẹ nhàng**:
   - Cấu hình HikariCP `maximum-pool-size: 5` (mặc định là 10-30), `minimum-idle: 2`.
2. **Tomcat Thread Pool tối ưu**:
   - `server.tomcat.threads.max: 20` (mặc định 200), `server.tomcat.threads.min-spare: 2`. Giúp giảm lượng stack memory tiêu thụ từ hàng trăm MB xuống chỉ còn vài chục MB.
3. **Stateless Session Management**:
   - Sử dụng Spring Security Stateless với JWT, không lưu session state trên Heap của server.
4. **Hỗ trợ Dual-Profile**:
   - `dev`: H2 Database chế độ tương thích MySQL (`MODE=MySQL;DATABASE_TO_LOWER=TRUE`), tự động chạy Flyway migrations trên RAM mà không cần bật MySQL server ngốn 1-2GB RAM.
   - `prod`: Kết nối tới MySQL 8 qua biến môi trường hoặc Docker.
5. **Frontend siêu nhẹ**:
   - Dùng **Vite** thay vì Webpack, build thời gian tính bằng mili-giây.
   - Dùng **Zustand** (<1KB) thay vì Redux.
   - Tailwind CSS compile-time purge: file CSS xuất xưởng chỉ khoảng 10-15KB.
