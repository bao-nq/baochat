# API DOCUMENTATION — TÀI LIỆU REST & WEBSOCKET API

## 1. Quy ước chung
- **Base URL:** `/api/v1`
- **Mã hóa:** UTF-8
- **Định dạng:** JSON
- **Xác thực:** Header `Authorization: Bearer <JWT_TOKEN>`

### Cấu trúc Response thành công
```json
{
  "success": true,
  "message": "Thông báo bằng tiếng Việt",
  "data": { ... }
}
```

### Cấu trúc Response lỗi tập trung (theo Mục 12 README)
```json
{
  "timestamp": "2026-11-20T10:30:00",
  "status": 404,
  "code": "CONVERSATION_NOT_FOUND",
  "message": "Không tìm thấy cuộc hội thoại.",
  "errors": null
}
```

---

## 2. Authentication API (`/api/v1/auth`)

### 2.1. Đăng ký tài khoản
- **Method:** `POST /api/v1/auth/register`
- **Request Body:**
```json
{
  "username": "bao",
  "email": "bao@example.com",
  "password": "Password123",
  "displayName": "Bảo Nguyễn"
}
```
- **Response:** `201 Created` kèm token và thông tin an toàn của user.

### 2.2. Đăng nhập
- **Method:** `POST /api/v1/auth/login`
- **Request Body:**
```json
{
  "email": "bao@example.com",
  "password": "Password123"
}
```
- **Response:** `200 OK`
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "username": "bao",
      "email": "bao@example.com",
      "displayName": "Bảo Nguyễn",
      "avatarUrl": null,
      "status": "ONLINE"
    }
  }
}
```

### 2.3. Lấy thông tin tài khoản hiện tại
- **Method:** `GET /api/v1/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response:** `200 OK` kèm thông tin user.

---

## 3. User API (`/api/v1/users`)
- `GET /api/v1/users?query=...&page=0&size=10`: Tìm kiếm người dùng theo username/display name.
- `GET /api/v1/users/{id}`: Xem thông tin người dùng công khai.
- `PUT /api/v1/users/me`: Cập nhật hồ sơ (displayName, avatarUrl).

---

## 4. Conversation API (`/api/v1/conversations`)
- `POST /api/v1/conversations`: Tạo cuộc hội thoại riêng giữa 2 người (chống tạo trùng).
  Request: `{ "targetUserId": 2 }`
- `GET /api/v1/conversations`: Lấy danh sách hội thoại của user hiện tại, sắp xếp theo tin nhắn mới nhất.
- `GET /api/v1/conversations/{id}`: Chi tiết cuộc hội thoại.

---

## 5. Message API (`/api/v1/conversations/{id}/messages`)
- `GET /api/v1/conversations/{id}/messages?page=0&size=30`: Tải lịch sử tin nhắn (có phân trang).
- `POST /api/v1/conversations/{id}/read`: Đánh dấu đã đọc tin nhắn trong cuộc hội thoại.

---

## 6. WebSocket & STOMP Protocol
- **Endpoint:** `/ws` (hỗ trợ SockJS fallback)
- **Xác thực kết nối (`CONNECT`):** Header `Authorization: Bearer <JWT_TOKEN>`
- **Gửi tin nhắn:** Client gửi STOMP frame tới `/app/chat.send`:
```json
{
  "conversationId": 1,
  "content": "Xin chào bạn!"
}
```
- **Đánh dấu đã đọc qua STOMP:** Client gửi tới `/app/chat.read` với `{ "conversationId": 1 }`.
- **Nhận tin nhắn trong hội thoại:** Subscribe vào `/topic/conversations/{id}` (yêu cầu là thành viên cuộc hội thoại).
- **Nhận trạng thái đã đọc:** Subscribe vào `/topic/conversations/{id}/read`.
- **Nhận thông báo tin nhắn mới cho sidebar:** Subscribe vào `/topic/users/{userId}/messages`.
- **Nhận trạng thái online/offline:** Subscribe vào `/topic/presence`.
- **Nhận lỗi riêng tư:** Subscribe vào `/user/queue/errors`.

---

## 7. Health Check
- `GET /api/v1/health`: Kiểm tra trạng thái hoạt động của backend (`{"status": "UP", "timestamp": "..."}`).
