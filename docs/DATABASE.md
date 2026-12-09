# DATABASE DESIGN — THIẾT KẾ CƠ SỞ DỮ LIỆU

## 1. Tổng quan
- Hệ quản trị: **MySQL 8.0** (với H2 tương thích MySQL cho môi trường test/dev nhẹ).
- Công cụ quản lý schema: **Flyway Migrations** (thư mục `src/main/resources/db/migration`).
- Cấu hình JPA: `spring.jpa.hibernate.ddl-auto=validate` (tuyệt đối không để Hibernate tự ý sửa schema).

---

## 2. Sơ đồ thực thể quan hệ (ERD)

```text
 +-----------------------------------+             +-----------------------------------+
 |               users               |             |           conversations           |
 +-----------------------------------+             +-----------------------------------+
 | PK  id            BIGINT AUTO_INC |             | PK  id            BIGINT AUTO_INC |
 |     username      VARCHAR(50) UNQ |             |     type          VARCHAR(20)     |
 |     email         VARCHAR(100)UNQ |             |     name          VARCHAR(100)    |
 |     password      VARCHAR(255)    |             |     created_at    DATETIME        |
 |     display_name  VARCHAR(100)    |             |     updated_at    DATETIME        |
 |     avatar_url    VARCHAR(255)    |             +-----------------------------------+
 |     status        VARCHAR(20)     |                               ^
 |     created_at    DATETIME        |                               | 1
 |     updated_at    DATETIME        |                               |
 +-----------------------------------+                               |
       ^                       ^                                     |
       | 1                     | 1                                   |
       |                       |                                     |
       | N                     | N                                   | N
 +-----------------------+   +-------------------------------------------+
 | conversation_members  |   |                 messages                  |
 +-----------------------+   +-------------------------------------------+
 | PK  id       BIGINT   |   | PK  id              BIGINT AUTO_INC       |
 | FK  convo_id BIGINT   |---+ | FK  conversation_id BIGINT              |
 | FK  user_id  BIGINT   |     | FK  sender_id       BIGINT              |
 |     joined_at DATETIME|     |     content         TEXT                |
 |     last_read DATETIME|     |     message_type    VARCHAR(20)         |
 | UNQ(convo_id,user_id) |     |     created_at      DATETIME            |
 +-----------------------+     |     updated_at      DATETIME            |
                               |     deleted_at      DATETIME            |
                               +-----------------------------------------+
```

---

## 3. Danh sách Migrations Flyway
- `V1__create_users_table.sql`: Bảng người dùng, chỉ mục UNIQUE cho `username` và `email`.
- `V2__create_conversations_table.sql`: Bảng cuộc hội thoại (loại `DIRECT` cho MVP).
- `V3__create_conversation_members_table.sql`: Bảng thành viên tham gia, ràng buộc UNIQUE `(conversation_id, user_id)` để chống tạo trùng lặp.
- `V4__create_messages_table.sql`: Bảng tin nhắn, khóa ngoại tới `conversations` và `users`, chỉ mục cho `created_at` phục vụ sắp xếp phân trang.
