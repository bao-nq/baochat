# DỰ ÁN WEB CHAT REALTIME

## Đặc tả dự án và hướng dẫn thực thi dành cho AI IDE Agent

> Tài liệu này là nguồn yêu cầu chính thức của dự án. AI IDE Agent phải đọc toàn bộ tài liệu trước khi triển khai, tuân thủ các yêu cầu, tự thực hiện công việc, kiểm tra kết quả và cập nhật tiến độ. Tất cả hướng dẫn, mô tả, tài liệu và báo cáo do Agent tạo ra phải sử dụng \\\*\\\*tiếng Việt\\\*\\\*. Tên class, package, method, biến, API và thuật ngữ kỹ thuật có thể sử dụng tiếng Anh theo quy ước lập trình.

\---

## 1\. Mục tiêu dự án

Xây dựng một ứng dụng web nhắn tin realtime cho phép người dùng đăng ký, đăng nhập, tìm người dùng khác, tạo cuộc trò chuyện riêng tư và trao đổi tin nhắn tức thời.

Dự án được thực hiện theo hướng thực tế của một Java Backend Developer: kiến trúc rõ ràng, bảo mật, có kiểm thử, có thể chạy ở môi trường local và dễ mở rộng.

### Mục tiêu kỹ thuật

* Xây dựng backend bằng Java và Spring Boot.
* Thiết kế REST API theo quy ước RESTful.
* Xác thực và phân quyền bằng Spring Security, JWT.
* Giao tiếp realtime bằng WebSocket và STOMP.
* Lưu trữ dữ liệu bằng MySQL.
* Sử dụng Spring Data JPA để thao tác dữ liệu.
* Xây dựng frontend bằng React và TypeScript.
* Tích hợp frontend với REST API và WebSocket.
* Có kiểm tra dữ liệu đầu vào, xử lý lỗi tập trung và kiểm tra quyền.
* Viết test cho các nghiệp vụ quan trọng.
* Cung cấp Docker Compose để chạy môi trường local.
* Duy trì tài liệu và checklist tiến độ.

\---

## 2\. Quy tắc bắt buộc dành cho AI Agent

### 2.1. Ngôn ngữ

* Tất cả giải thích, hướng dẫn, tài liệu, báo cáo tiến độ và nội dung README phải viết bằng tiếng Việt.
* Giao diện người dùng phải dùng tiếng Việt.
* Thông báo lỗi cho người dùng phải dễ hiểu và bằng tiếng Việt.
* Tên class, method, package, biến, endpoint và các thành phần kỹ thuật giữ theo quy ước tiếng Anh.
* Không tự ý chuyển tài liệu hoặc giao diện sang tiếng Anh.

### 2.2. Trước khi bắt đầu

1. Đọc toàn bộ README này.
2. Kiểm tra cấu trúc thư mục hiện tại.
3. Kiểm tra các file và code đã tồn tại.
4. Xác định dự án đang ở giai đoạn nào.
5. Không tạo lại hoặc ghi đè code đang hoạt động nếu không cần thiết.
6. Tiếp tục từ tiến độ hiện tại, không triển khai lại từ đầu một cách tùy tiện.

### 2.3. Tự chủ triển khai

Agent được phép chủ động:

* Tạo, sửa và tổ chức file.
* Cài đặt dependencies cần thiết.
* Viết source code.
* Cấu hình backend, frontend và database.
* Tạo migration database.
* Chạy lệnh trong terminal.
* Chạy build và test.
* Đọc lỗi, tìm nguyên nhân và sửa lỗi do code của Agent gây ra.
* Refactor nếu giúp code dễ bảo trì hơn.
* Cập nhật README và checklist.

Agent không được chỉ đưa ra kế hoạch rồi dừng lại. Phải thực sự triển khai các task được giao.

### 2.4. Quy trình thực hiện từng task

Với mỗi task, Agent phải:

1. Đọc yêu cầu.
2. Kiểm tra các file liên quan.
3. Triển khai chức năng.
4. Chạy kiểm tra hoặc test phù hợp.
5. Sửa lỗi nếu có.
6. Xác minh chức năng hoạt động.
7. Cập nhật checklist.
8. Ghi nhận quyết định kỹ thuật quan trọng.
9. Tiếp tục task kế tiếp khi không có vấn đề cần người dùng quyết định.

### 2.5. Quy tắc xử lý lỗi

* Không bỏ qua lỗi build, lỗi test hoặc lỗi runtime.
* Không xóa test hoặc giảm mức kiểm tra chỉ để làm cho test “pass”.
* Không thay chức năng thật bằng dữ liệu giả để báo hoàn thành.
* Không dùng `catch` rỗng hoặc che giấu lỗi.
* Khi gặp lỗi, tìm nguyên nhân gốc và sửa.
* Sau khi sửa, chạy lại lệnh đã thất bại.
* Nếu bị chặn bởi thông tin hoặc quyền truy cập không thể tự xử lý, ghi rõ lỗi, nguyên nhân, việc cần người dùng hỗ trợ và tiếp tục các task độc lập nếu có thể.

### 2.6. Quy tắc kiến trúc

* Sử dụng kiến trúc Modular Monolith.
* Không xây dựng microservices.
* Không thêm công nghệ không cần thiết.
* Không đưa business logic vào Controller.
* Không trả Entity trực tiếp từ API.
* Sử dụng DTO cho request và response.
* Sử dụng constructor injection.
* Sử dụng transaction phù hợp.
* Kiểm tra và validate dữ liệu đầu vào.
* Xử lý exception tập trung.
* Kiểm tra quyền truy cập dữ liệu.
* Tránh code trùng lặp và abstraction không cần thiết.
* Ưu tiên code dễ đọc, dễ kiểm tra và dễ bảo trì.

### 2.7. Quy tắc hoàn thành giai đoạn

Chỉ đánh dấu một task hoặc phase hoàn thành khi:

* Code đã được triển khai.
* Chức năng đáp ứng yêu cầu.
* Build thành công.
* Test phù hợp đã chạy và đạt.
* Đã xác minh kết quả.
* Tài liệu/checklist đã cập nhật.

Không đánh dấu hoàn thành chỉ vì đã tạo file hoặc viết code.

\---

## 3\. Công nghệ sử dụng

### Backend

* Java 21
* Spring Boot 3.x
* Spring Web
* Spring Data JPA
* Spring Security
* Spring WebSocket
* STOMP
* JWT
* Bean Validation
* Lombok
* Maven

### Cơ sở dữ liệu

* MySQL 8

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Axios
* Zustand
* STOMP.js
* SockJS

### Kiểm thử

* JUnit 5
* Mockito
* Spring Boot Test
* MockMvc
* Vitest
* React Testing Library

### Môi trường và công cụ

* Git
* Docker
* Docker Compose
* Postman
* IntelliJ IDEA
* Visual Studio Code

Agent có thể điều chỉnh phiên bản thư viện để đảm bảo tương thích, nhưng phải chọn phiên bản ổn định, tương thích với nhau và ghi nhận thay đổi quan trọng.

\---

## 4\. Phạm vi tính năng

Chia dự án thành 2 cấp độ. Phải hoàn thành MVP trước khi triển khai các tính năng nâng cao.

### 4.1. MVP — Phiên bản đầu tiên

* Đăng ký tài khoản.
* Đăng nhập.
* JWT authentication.
* Xem và cập nhật hồ sơ.
* Tìm kiếm người dùng.
* Tạo cuộc trò chuyện riêng giữa 2 người.
* Danh sách cuộc trò chuyện.
* Chat text realtime.
* Lưu tin nhắn vào database.
* Tải lịch sử chat.
* Trạng thái online/offline cơ bản.
* Trạng thái đã đọc cơ bản.
* Giao diện responsive.
* Kiểm thử chức năng quan trọng.
* Chạy local bằng Docker Compose.

### 4.2. Tính năng nâng cao — Chỉ thực hiện sau MVP

* Chat nhóm.
* Gửi ảnh.
* Gửi file.
* Typing indicator.
* Chỉnh sửa tin nhắn.
* Xóa tin nhắn.
* Tìm kiếm nội dung tin nhắn.
* Emoji reaction.
* Thông báo.
* Rate limiting.
* Redis cho mở rộng realtime nhiều instance.
* CI/CD.

Không triển khai tính năng nâng cao trước khi các luồng MVP hoạt động end-to-end.

\---

## 5\. Kiến trúc tổng thể

```text
                    FRONTEND
               React + TypeScript
                       |
          +------------+-------------+
          |                          |
       REST API                  WebSocket
          |                          |
          +------------+-------------+
                       |
                SPRING BOOT
                       |
     +-----------------+------------------+
     |                 |                  |
 Controller          Service           Security
     |                 |                  |
     +-----------------+------------------+
                       |
                  Repository
                       |
                    MySQL
```

### REST API dùng cho

* Đăng ký và đăng nhập.
* Hồ sơ người dùng.
* Tìm kiếm người dùng.
* Tạo và xem cuộc hội thoại.
* Tải lịch sử tin nhắn.
* Đánh dấu đã đọc.

### WebSocket dùng cho

* Gửi và nhận tin nhắn realtime.
* Cập nhật trạng thái online/offline.
* Cập nhật trạng thái đọc.
* Typing indicator (giai đoạn nâng cao).

\---

## 6\. Thiết kế cơ sở dữ liệu

Sử dụng MySQL. Quản lý thay đổi schema bằng Flyway.

Không phụ thuộc vào việc Hibernate tự tạo schema trong môi trường triển khai. Sử dụng:

```properties
spring.jpa.hibernate.ddl-auto=validate
```

Mọi thay đổi schema phải được thực hiện qua migration Flyway.

### 6.1. Bảng `users`

Lưu tài khoản và hồ sơ người dùng.

Các trường dự kiến:

* `id`
* `username`
* `email`
* `password`
* `display\\\_name`
* `avatar\\\_url`
* `status`
* `created\\\_at`
* `updated\\\_at`

Yêu cầu:

* `id` là primary key.
* `username` không được trùng.
* `email` không được trùng.
* Password phải lưu BCrypt hash.
* Email và username phải được chuẩn hóa.
* Không bao giờ trả password trong response.

### 6.2. Bảng `conversations`

Lưu thông tin hội thoại.

Các trường dự kiến:

* `id`
* `type`
* `name`
* `created\\\_at`
* `updated\\\_at`

Loại hội thoại:

* `DIRECT`
* `GROUP`

MVP chỉ yêu cầu hội thoại `DIRECT`.

### 6.3. Bảng `conversation\\\_members`

Lưu quan hệ người dùng và hội thoại.

Các trường dự kiến:

* `id`
* `conversation\\\_id`
* `user\\\_id`
* `joined\\\_at`
* `last\\\_read\\\_at`

Yêu cầu:

* Một user có thể tham gia nhiều conversation.
* Một conversation có thể có nhiều thành viên.
* Không được tạo membership trùng.
* Chỉ thành viên mới được truy cập conversation và tin nhắn.

### 6.4. Bảng `messages`

Lưu tin nhắn.

Các trường dự kiến:

* `id`
* `conversation\\\_id`
* `sender\\\_id`
* `content`
* `message\\\_type`
* `created\\\_at`
* `updated\\\_at`
* `deleted\\\_at`

Loại message:

* `TEXT`
* `IMAGE`

MVP chỉ cần `TEXT`.

Yêu cầu:

* Message thuộc một conversation.
* Message có sender.
* Sender phải là thành viên conversation.
* Nội dung message phải được validate.
* Lịch sử được sắp xếp ổn định theo thời gian và ID.
* Lịch sử phải hỗ trợ phân trang.
* Xóa message không được làm hỏng lịch sử conversation.

### 6.5. Quan hệ

* User có nhiều conversation thông qua `conversation\\\_members`.
* Conversation có nhiều thành viên.
* Conversation có nhiều message.
* Message thuộc một conversation.
* Message do một user gửi.

Agent phải tạo ERD hoặc tài liệu quan hệ database và migration phù hợp.

\---

## 7\. Cấu trúc Backend

Package gốc:

```text
com.realtimechat
```

Cấu trúc gợi ý:

```text
backend/
└── src/
    ├── main/
    │   ├── java/com/realtimechat/
    │   │   ├── RealtimeChatApplication.java
    │   │   ├── config/
    │   │   ├── common/
    │   │   ├── auth/
    │   │   ├── user/
    │   │   ├── conversation/
    │   │   ├── message/
    │   │   ├── websocket/
    │   │   ├── exception/
    │   │   └── security/
    │   │
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/
    │
    └── test/
```

Mỗi module nghiệp vụ cần được tổ chức phù hợp, ví dụ:

```text
user/
├── controller/
├── service/
├── repository/
├── entity/
├── dto/
└── mapper/
```

Agent được phép điều chỉnh cấu trúc nếu cần, nhưng phải duy trì phân chia trách nhiệm rõ ràng và tránh tạo package quá phức tạp.

\---

## 8\. Yêu cầu chức năng Backend

### 8.1. Authentication

Triển khai:

* Đăng ký.
* Đăng nhập.
* JWT access token.
* BCrypt.
* Endpoint lấy thông tin user hiện tại.
* Authentication filter.
* Xử lý lỗi chưa xác thực.
* Xử lý lỗi không đủ quyền.

#### Đăng ký

```http
POST /api/v1/auth/register
```

Request:

```json
{
  "username": "bao",
  "email": "bao@example.com",
  "password": "Password123",
  "displayName": "Bao"
}
```

Yêu cầu:

* Validate username.
* Validate email.
* Validate password.
* Từ chối username đã tồn tại.
* Từ chối email đã tồn tại.
* Mã hóa password.
* Tạo user.
* Trả về thông tin an toàn của user.

#### Đăng nhập

```http
POST /api/v1/auth/login
```

Request:

```json
{
  "email": "bao@example.com",
  "password": "Password123"
}
```

Yêu cầu:

* Kiểm tra tài khoản.
* Kiểm tra password.
* Tạo JWT.
* Trả token và thông tin user an toàn.
* Không tiết lộ tài khoản hoặc password nào sai theo cách gây rủi ro bảo mật.

#### Lấy người dùng hiện tại

```http
GET /api/v1/auth/me
```

Yêu cầu:

* Bắt buộc JWT hợp lệ.
* Trả về user hiện tại.
* Không trả password hoặc dữ liệu nội bộ.

### 8.2. User Management

```http
GET /api/v1/users
GET /api/v1/users/{id}
PUT /api/v1/users/me
```

Yêu cầu:

* Tìm kiếm user theo username hoặc display name.
* Có phân trang.
* Không trả password.
* Chỉ cho phép user cập nhật thông tin của chính họ.
* Validate dữ liệu cập nhật.

### 8.3. Conversation Management

```http
POST /api/v1/conversations
GET /api/v1/conversations
GET /api/v1/conversations/{id}
```

Yêu cầu:

* Tạo conversation riêng giữa 2 user.
* Không tạo conversation DIRECT trùng giữa cùng 2 người.
* Lấy danh sách conversation của user hiện tại.
* Sắp xếp conversation theo tin nhắn gần nhất.
* Kiểm tra membership trước khi truy cập.
* Không cho phép user ngoài cuộc hội thoại đọc dữ liệu.

### 8.4. Message Management

```http
GET /api/v1/conversations/{id}/messages
POST /api/v1/conversations/{id}/read
```

Yêu cầu:

* Tải lịch sử message.
* Hỗ trợ pagination.
* Sắp xếp message ổn định.
* Kiểm tra membership.
* Đánh dấu đã đọc.
* Hạn chế truy vấn không cần thiết.

Các endpoint sửa và xóa message có thể triển khai sau khi MVP ổn định.

\---

## 9\. WebSocket và STOMP

### 9.1. Endpoint kết nối

```text
/ws
```

Sử dụng WebSocket và STOMP. SockJS có thể được cấu hình để hỗ trợ fallback nếu cần.

### 9.2. Destination

|Destination|Chức năng|
|-|-|
|`/app/chat.send`|Client gửi message|
|`/topic/conversations/{id}`|Nhận message trong conversation|
|`/user/queue/errors`|Nhận lỗi riêng của user|

### 9.3. Payload gửi message

```json
{
  "conversationId": 1,
  "content": "Xin chào!"
}
```

### 9.4. Payload message trả về

```json
{
  "id": 101,
  "conversationId": 1,
  "senderId": 5,
  "senderName": "Bao",
  "content": "Xin chào!",
  "createdAt": "2026-11-20T10:30:00"
}
```

### 9.5. Luồng xử lý message

1. Client kết nối WebSocket.
2. Server xác thực user.
3. Client gửi message qua STOMP.
4. Server xác thực sender.
5. Server kiểm tra sender thuộc conversation.
6. Server validate nội dung.
7. Server lưu message vào MySQL.
8. Sau khi lưu thành công, server publish message đến destination phù hợp.
9. Các thành viên đang kết nối nhận message.
10. Người offline có thể tải message từ database khi đăng nhập lại.

Message phải được lưu thành công trước khi phát đến người nhận.

Không cho phép client tự chọn sender ID để giả mạo người gửi. Sender phải lấy từ principal đã xác thực.

Không cho phép người dùng subscribe vào conversation mà họ không phải thành viên.

\---

## 10\. Frontend

Xây dựng giao diện web chat hiện đại, gọn gàng, responsive và dễ sử dụng.

### 10.1. Ngôn ngữ

* Toàn bộ giao diện dùng tiếng Việt.
* Các thông báo lỗi và trạng thái dùng tiếng Việt.
* Tên kỹ thuật chỉ xuất hiện khi cần thiết.

### 10.2. Màn hình

* Đăng nhập.
* Đăng ký.
* Trang chat chính.
* Danh sách conversation.
* Khung chat.
* Hồ sơ cá nhân.
* Cài đặt cơ bản.

### 10.3. Yêu cầu giao diện

* Thiết kế sạch, hiện đại.
* Responsive trên desktop, tablet và mobile.
* Có trạng thái loading.
* Có trạng thái lỗi.
* Có trạng thái empty.
* Có thông báo khi không có conversation.
* Phân biệt message của mình và message người khác.
* Hiển thị timestamp.
* Có thể cuộn lịch sử chat.
* Không sử dụng dữ liệu mock sau khi API thật đã được tích hợp.
* Không để nút hoặc tính năng giả hoạt động.

### 10.4. Cấu trúc frontend gợi ý

```text
frontend/
└── src/
    ├── components/
    │   ├── common/
    │   ├── chat/
    │   └── conversation/
    ├── pages/
    ├── services/
    ├── hooks/
    ├── stores/
    ├── types/
    ├── utils/
    ├── routes/
    └── App.tsx
```

### 10.5. Tích hợp

* Axios dùng cho REST API.
* STOMP client dùng cho WebSocket.
* Zustand dùng quản lý state phù hợp.
* JWT được xử lý an toàn.
* Không hardcode backend URL trong nhiều file.
* Sử dụng environment variables cho cấu hình frontend.

\---

## 11\. Bảo mật

Các yêu cầu bắt buộc:

* Password sử dụng BCrypt.
* JWT phải được kiểm tra.
* WebSocket phải được xác thực.
* Kiểm tra quyền truy cập conversation.
* Không cho user đọc message của người khác.
* Không cho user sửa/xóa message của người khác.
* Validate input.
* Cấu hình CORS theo môi trường.
* Không log password, JWT hoặc dữ liệu nhạy cảm.
* Secret không được hardcode trong source code.
* Không commit file chứa secret.
* Xử lý lỗi không tiết lộ stack trace cho client.
* Chống truy cập IDOR bằng kiểm tra quyền ở tầng nghiệp vụ.

\---

## 12\. Xử lý lỗi và response API

Xây dựng cơ chế xử lý lỗi tập trung.

Response lỗi tham khảo:

```json
{
  "timestamp": "2026-11-20T10:30:00",
  "status": 404,
  "code": "CONVERSATION\\\_NOT\\\_FOUND",
  "message": "Không tìm thấy cuộc hội thoại."
}
```

Yêu cầu:

* Có cấu trúc response thống nhất.
* Message dành cho người dùng viết bằng tiếng Việt.
* Có error code ổn định để frontend xử lý.
* Validation error phải chỉ ra trường bị lỗi phù hợp.
* Không trả stack trace.
* Sử dụng exception phù hợp.
* Tránh xử lý lỗi trùng lặp ở nhiều nơi.

\---

## 13\. Kiểm thử

### Backend

Sử dụng:

* JUnit 5.
* Mockito.
* Spring Boot Test.
* MockMvc.

Kiểm thử các trường hợp:

* Đăng ký thành công.
* Email đã tồn tại.
* Username đã tồn tại.
* Đăng nhập thành công.
* Đăng nhập sai.
* JWT không hợp lệ.
* Truy cập API không có quyền.
* Tạo conversation thành công.
* Không tạo conversation DIRECT trùng.
* User không thuộc conversation không thể truy cập.
* Gửi message hợp lệ.
* Gửi message vào conversation không tồn tại.
* Gửi message vào conversation không có quyền.
* Tải lịch sử message.
* Pagination hoạt động.

### Frontend

Sử dụng:

* Vitest.
* React Testing Library.

Kiểm thử:

* Form đăng nhập.
* Form đăng ký.
* Validation.
* Hiển thị danh sách conversation.
* Hiển thị message.
* Trạng thái loading.
* Trạng thái lỗi.
* Các luồng tương tác quan trọng.

### Kiểm thử tích hợp

Kiểm tra:

* Backend kết nối database.
* REST API hoạt động.
* JWT bảo vệ endpoint.
* WebSocket kết nối thành công.
* Hai tài khoản có thể gửi và nhận message realtime.
* Message được lưu và truy xuất sau khi reload.

\---

## 14\. Git và quản lý source code

### Branch đề xuất

```text
main
develop
feature/auth
feature/user
feature/conversation
feature/message
feature/websocket
feature/frontend
feature/docker
```

### Quy ước commit

```text
feat: implement user registration
feat: implement jwt authentication
feat: create conversation api
feat: implement websocket messaging
fix: validate conversation membership
refactor: improve message service
test: add message service tests
docs: update project documentation
```

### Quy trình

1. Tạo feature branch.
2. Triển khai chức năng.
3. Viết hoặc cập nhật test.
4. Chạy test.
5. Commit.
6. Push.
7. Tạo Pull Request nếu làm theo nhánh.
8. Merge sau khi kiểm tra.

\---

## 15\. Các giai đoạn triển khai

Agent phải thực hiện theo thứ tự sau.

### Phase 1 — Khởi tạo dự án

* \[x] Kiểm tra môi trường.
* \[x] Khởi tạo Spring Boot.
* \[x] Cấu hình Maven.
* \[x] Tạo cấu trúc backend.
* \[x] Khởi tạo React + TypeScript.
* \[x] Tạo cấu trúc frontend.
* \[ ] Thiết lập Git.
* \[x] Tạo `.gitignore`.
* \[x] Tạo file cấu hình môi trường mẫu.

**Điều kiện hoàn thành:** Backend và frontend khởi chạy được.

### Phase 2 — Database

* \[x] Cấu hình MySQL.
* \[x] Cấu hình kết nối database.
* \[x] Cài Flyway.
* \[x] Tạo migration users.
* \[x] Tạo migration conversations.
* \[x] Tạo migration conversation\_members.
* \[x] Tạo migration messages.
* \[x] Tạo index và unique constraints phù hợp.
* \[x] Kiểm tra migration.

**Điều kiện hoàn thành:** Database được tạo và backend kết nối thành công.

### Phase 3 — Authentication

* \[x] Tạo User entity.
* \[x] Tạo User repository.
* \[x] Tạo DTO.
* \[x] Tạo register service.
* \[x] Tạo login service.
* \[x] BCrypt.
* \[x] JWT service.
* \[x] Security filter.
* \[x] Security configuration.
* \[x] Register API.
* \[x] Login API.
* \[x] Current user API.
* \[x] Validation.
* \[x] Test.

**Điều kiện hoàn thành:** Đăng ký, đăng nhập và endpoint được bảo vệ hoạt động.

### Phase 4 — User

* \[x] API lấy profile.
* \[x] API cập nhật profile.
* \[x] API tìm kiếm user.
* \[x] Pagination.
* \[x] Validation.
* \[x] Authorization.
* \[x] Test.

**Điều kiện hoàn thành:** Có thể tìm kiếm và xem/cập nhật profile an toàn.

### Phase 5 — Conversation

* \[x] Conversation entity.
* \[x] ConversationMember entity.
* \[x] Repository.
* \[x] DTO.
* \[x] Service.
* \[x] Tạo conversation DIRECT.
* \[x] Chống conversation trùng.
* \[x] Danh sách conversation.
* \[x] Conversation details.
* \[x] Membership validation.
* \[x] Test.

**Điều kiện hoàn thành:** Hai user có thể tạo và truy cập conversation hợp lệ.

### Phase 6 — Message và lịch sử

* \[x] Message entity.
* \[x] Message repository.
* \[x] Message service.
* \[x] Message DTO.
* \[x] API tải lịch sử.
* \[x] Pagination.
* \[x] Sorting.
* \[x] Read status.
* \[x] Kiểm tra quyền.
* \[x] Test.

**Điều kiện hoàn thành:** Message được lưu và tải lại chính xác từ database.

### Phase 7 — WebSocket

* \[x] WebSocket configuration.
* \[x] STOMP configuration.
* \[x] WebSocket authentication.
* \[x] Xác thực sender.
* \[x] Kiểm tra conversation membership.
* \[x] Send message.
* \[x] Persist message.
* \[x] Publish message.
* \[x] Receive message.
* \[x] Online/offline events.
* \[x] Read events.
* \[x] Test kết nối nhiều user.

**Điều kiện hoàn thành:** Hai tài khoản đang kết nối có thể trao đổi message realtime, message được lưu bền vững.

### Phase 8 — Frontend

* \[x] Thiết lập React Router.
* \[x] Thiết kế giao diện.
* \[x] Trang đăng nhập.
* \[x] Trang đăng ký.
* \[x] Quản lý phiên đăng nhập.
* \[x] Trang chat.
* \[x] Conversation list.
* \[x] Chat window.
* \[x] User search.
* \[x] Profile.
* \[x] Axios integration.
* \[x] WebSocket integration.
* \[x] Loading/error/empty states.
* \[x] Responsive.
* \[x] Test.

**Điều kiện hoàn thành:** Người dùng có thể thao tác toàn bộ MVP từ giao diện.

### Phase 9 — Tích hợp và kiểm thử tổng thể

* \[x] Kiểm tra toàn bộ luồng đăng ký.
* \[x] Kiểm tra toàn bộ luồng đăng nhập.
* \[x] Kiểm tra tìm kiếm user.
* \[x] Kiểm tra tạo conversation.
* \[x] Kiểm tra gửi/nhận message.
* \[x] Kiểm tra tải lịch sử.
* \[x] Kiểm tra read status.
* \[x] Kiểm tra quyền truy cập.
* \[x] Kiểm tra lỗi API.
* \[x] Kiểm tra frontend/backend integration.
* \[x] Sửa lỗi phát hiện.

**Điều kiện hoàn thành:** MVP hoạt động end-to-end và không còn lỗi nghiêm trọng đã biết.

### Phase 10 — Docker và triển khai

* \[x] Backend Dockerfile.
* \[x] Frontend Dockerfile nếu phù hợp.
* \[x] Docker Compose.
* \[x] MySQL service.
* \[x] Environment variables.
* \[x] Health checks.
* \[x] Hướng dẫn chạy.
* \[ ] Kiểm tra chạy từ môi trường sạch.

**Điều kiện hoàn thành:** Có thể khởi chạy dự án theo hướng dẫn bằng Docker.

### Phase 11 — Tính năng nâng cao

Chỉ bắt đầu khi Phase 1–10 đã hoàn thành.

* \[ ] Group chat.
* \[ ] Image upload.
* \[ ] File sharing.
* \[ ] Typing indicator.
* \[ ] Edit message.
* \[ ] Delete message.
* \[ ] Message search.
* \[ ] Emoji reactions.
* \[ ] Notification.
* \[ ] Rate limiting.
* \[ ] Redis nếu có nhu cầu mở rộng.

\---

## 16\. Quy tắc Definition of Done

Một tính năng chỉ được xem là hoàn thành khi đáp ứng tất cả điều kiện phù hợp:

* \[ ] Đã triển khai logic.
* \[ ] Đã tích hợp với các module liên quan.
* \[ ] Đã kiểm tra dữ liệu đầu vào.
* \[ ] Đã kiểm tra quyền.
* \[ ] Đã xử lý lỗi.
* \[ ] Có test phù hợp.
* \[ ] Test đã chạy và đạt.
* \[ ] Không để lộ dữ liệu nhạy cảm.
* \[ ] Code không tạo lỗi build.
* \[ ] Tài liệu đã cập nhật.
* \[ ] Checklist đã cập nhật đúng trạng thái.

\---

## 17\. Quản lý tiến độ

Agent phải duy trì các tài liệu sau:

```text
docs/
├── PROJECT\\\_STATUS.md
├── ARCHITECTURE.md
├── DATABASE.md
├── API\\\_DOCUMENTATION.md
├── DEVELOPMENT\\\_LOG.md
└── DECISIONS.md
```

### PROJECT\_STATUS.md

Cập nhật:

* Phase hiện tại.
* Task đã hoàn thành.
* Task đang làm.
* Task chưa làm.
* Lỗi đang tồn tại.
* Việc cần thực hiện tiếp theo.

### DEVELOPMENT\_LOG.md

Ghi nhận:

* Ngày thực hiện.
* Công việc đã triển khai.
* File quan trọng đã thay đổi.
* Test đã chạy.
* Kết quả.
* Vấn đề gặp phải và cách xử lý.

### DECISIONS.md

Ghi nhận những quyết định kiến trúc đáng chú ý và lý do lựa chọn.

Agent phải cập nhật các tài liệu này sau mỗi giai đoạn, không chỉ ở cuối dự án.

\---

## 18\. Hướng dẫn chạy dự án

Agent phải tạo và duy trì hướng dẫn chạy thực tế theo cấu hình cuối cùng.

### Yêu cầu môi trường

* Java 21.
* Maven.
* MySQL 8 hoặc Docker.
* Node.js phiên bản LTS.
* npm.
* Git.

### Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Database

Tạo database bằng migration Flyway. Không yêu cầu người dùng tự tạo bảng thủ công nếu dự án đã cấu hình migration tự động.

### Docker

Agent phải cung cấp Docker Compose để chạy các dịch vụ cần thiết và cập nhật hướng dẫn với các lệnh thực tế.

Không được ghi hướng dẫn chạy chưa kiểm chứng.

\---

## 19\. Environment và bảo vệ secret

Tạo file:

```text
.env.example
```

Ví dụ biến cấu hình:

```env
DB\\\_HOST=localhost
DB\\\_PORT=3306
DB\\\_NAME=realtime\\\_chat
DB\\\_USERNAME=chat\\\_user
DB\\\_PASSWORD=change\\\_me

JWT\\\_SECRET=replace\\\_with\\\_secure\\\_secret

BACKEND\\\_PORT=8080
FRONTEND\\\_PORT=5173
```

Yêu cầu:

* `.env` phải nằm trong `.gitignore`.
* Chỉ commit `.env.example`.
* Không sử dụng secret thật trong source code.
* Không đưa password hoặc JWT secret vào log.
* Không sử dụng cấu hình production cho môi trường phát triển.

Agent phải cấu hình các biến phù hợp với ứng dụng thực tế, không tạo biến chỉ để cho có.

\---

## 20\. Giao diện và trải nghiệm người dùng

Thiết kế giao diện theo phong cách ứng dụng nhắn tin hiện đại.

### Bố cục chính

* Sidebar: danh sách cuộc hội thoại.
* Header: thông tin người đang chat.
* Main: nội dung tin nhắn.
* Footer: ô nhập và nút gửi.
* Profile: thông tin người dùng.

### Yêu cầu

* Giao diện sạch và dễ sử dụng.
* Responsive.
* Màu sắc nhất quán.
* Typography dễ đọc.
* Tin nhắn hai phía khác nhau rõ ràng.
* Hiển thị thời gian.
* Có loading state.
* Có empty state.
* Có error state.
* Có trạng thái kết nối realtime.
* Có thể sử dụng icon library phù hợp.
* Không tạo các nút không có chức năng.
* Không sử dụng mock data để thay thế API thật trong bản hoàn thiện.

\---

## 21\. Báo cáo sau mỗi phase

Sau khi hoàn thành mỗi phase, Agent phải báo cáo bằng tiếng Việt theo cấu trúc:

```text
PHASE:
Tên giai đoạn

TRẠNG THÁI:
Hoàn thành / Chưa hoàn thành / Đang bị chặn

ĐÃ THỰC HIỆN:
- ...

FILE ĐÃ TẠO / CHỈNH SỬA:
- ...

KIỂM TRA:
- Lệnh đã chạy:
- Kết quả:

LỖI CÒN TỒN TẠI:
- ...

PHASE TIẾP THEO:
- ...
```

Agent phải báo cáo ngắn gọn, có bằng chứng từ kết quả thực thi. Không được tuyên bố test thành công nếu chưa chạy test.

\---

## 22\. Điều kiện hoàn thành toàn dự án

Dự án MVP được xem là hoàn thành khi:

* Người dùng đăng ký tài khoản.
* Người dùng đăng nhập.
* Authentication hoạt động.
* Người dùng tìm được người khác.
* Người dùng tạo được conversation riêng.
* Người dùng gửi message.
* Người nhận nhận message realtime.
* Message được lưu vào MySQL.
* Lịch sử message được tải lại.
* User không có quyền không thể truy cập conversation.
* Frontend hoạt động với backend thật.
* Các test quan trọng đạt.
* Backend và frontend chạy ổn định.
* Docker Compose hoạt động.
* Tài liệu được cập nhật.
* Không còn lỗi nghiêm trọng đã biết.

\---

## 23\. Chỉ thị bắt đầu thực hiện

AI Agent hãy bắt đầu làm việc ngay theo tài liệu này.

### Việc đầu tiên

1. Đọc toàn bộ README.
2. Kiểm tra workspace hiện tại.
3. Xác định file đã tồn tại và tình trạng project.
4. Tạo tài liệu quản lý tiến độ.
5. Thực hiện Phase 1.
6. Tiếp tục các phase kế tiếp theo đúng thứ tự.
7. Không chỉ đưa ra kế hoạch; phải thực sự tạo file, viết code, chạy lệnh và kiểm tra.
8. Tự sửa các lỗi phát sinh từ quá trình triển khai.
9. Cập nhật checklist sau mỗi task.
10. Duy trì toàn bộ hướng dẫn, báo cáo và tài liệu bằng tiếng Việt.

Nếu workspace trống, hãy khởi tạo dự án từ đầu.

Nếu workspace đã có source code, hãy phân tích và tiếp tục từ trạng thái hiện tại.

Ưu tiên xây dựng một sản phẩm MVP hoàn chỉnh, chạy được, an toàn và có chất lượng code tốt hơn việc tạo ra quá nhiều tính năng chưa hoàn thiện.

**Bắt đầu từ Phase 1 và tiếp tục triển khai theo roadmap cho đến khi hoàn thành các tiêu chí MVP hoặc gặp một vấn đề thực sự cần người dùng quyết định.**

