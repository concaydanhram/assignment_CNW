# Ex3 – Fullstack RBAC: Quản lý người dùng và phân quyền

Bài tập IT4409. Backend: Node.js, Express 5, MongoDB/Mongoose, bcryptjs, jsonwebtoken. Frontend: React (CDN), Axios, HTML, CSS.

| Thành phần | Đường dẫn |
| --- | --- |
| Frontend (GitHub Pages, tên miền trong `CNAME`) | `https://hoangblmixi.id.vn/ex3_rbac/frontend/` |
| Backend online (Render, MongoDB Atlas) | `https://ex3-rbac-20235332.onrender.com/api/v1` |
| Backend ở máy local | `http://localhost:3001/api/v1` |
| Postman collection T01–T24 | `postman/Ex3-RBAC.postman_collection.json` |

## Cấu trúc thư mục

```
ex3_rbac/
├── backend/
│   ├── .env.example        Các biến môi trường (không có giá trị thật)
│   ├── server.js           Khởi tạo app, CORS, routes, error handler
│   ├── seed.js             Tạo dữ liệu mẫu (xóa dữ liệu cũ của 3 collection)
│   ├── models/             Permission, Role, User
│   ├── middleware/
│   │   ├── auth.js         authenticate, requirePermission
│   │   └── load.js         loadUser (:userId), loadRole (:roleId)
│   ├── routes/             auth.js, users.js, roles.js, permissions.js
│   └── utils/              http.js (fail, phân trang, biểu diễn tài nguyên), rbac.js
├── frontend/index.html     Toàn bộ giao diện React
└── postman/                Collection T01–T24
```

## Chạy ở máy local

1. Tạo file `.env`:

   ```powershell
   cd ex3_rbac/backend
   copy .env.example .env
   ```

   Điền `MONGODB_URI` (MongoDB Atlas, username/password là MSSV, database `it4409_rbac`) và một chuỗi `JWT_SECRET` dài, ngẫu nhiên.

2. Cài thư viện và tạo dữ liệu mẫu:

   ```powershell
   npm install
   node seed.js
   ```

3. Chạy server:

   ```powershell
   npm start
   ```

4. Mở `frontend/index.html` bằng VS Code Live Server (`http://127.0.0.1:5500`). Không mở trực tiếp bằng `file://` vì CORS sẽ chặn origin `null`.

Tài khoản mẫu do `seed.js` tạo đều dùng mật khẩu `SEED_PASSWORD` trong `.env`. Nếu để trống biến này, mật khẩu là `Admin@2026`.

| Vai trò | Email |
| --- | --- |
| super-admin (bản thân) | hoang.bl235332@sis.hust.edu.vn |
| super-admin (giảng viên) | gv.admin@sis.hust.edu.vn |
| user-manager (giảng viên) | gv.manager@sis.hust.edu.vn |
| auditor (giảng viên) | gv.auditor@sis.hust.edu.vn |
| member (giảng viên) | gv.member@sis.hust.edu.vn |

> **Cần sửa trước khi nộp:** trong `seed.js`, thay các dòng "Thành viên nhóm BTL" và "Bạn ngồi cạnh" bằng họ tên và email thật (mục III.1.11 của đề).

## Chạy Postman collection

Import `postman/Ex3-RBAC.postman_collection.json`, rồi chạy toàn bộ bằng Collection Runner theo đúng thứ tự. Các request S1–S6 lấy token của 4 vai trò và id vai trò. Muốn chạy với Backend online thì đổi biến `baseUrl`. Nếu seed dùng mật khẩu khác thì đổi biến `password`.

Mỗi lần chạy, collection tạo người dùng tạm có email chứa `runId`, nên có thể chạy lại nhiều lần mà không cần seed lại.

## Triển khai online

### Frontend: GitHub Pages với tên miền `hoangblmixi.id.vn`

Repository đã có `CNAME`, nên mọi file trên nhánh GitHub Pages được phục vụ dưới tên miền này. Sau khi đẩy thư mục `ex3_rbac/` lên nhánh đó, Frontend có tại `https://hoangblmixi.id.vn/ex3_rbac/frontend/`.

Frontend chỉ có một chỗ cấu hình là hằng `API_BASE` trong `frontend/index.html`:

- Hiện tại `API_BASE` là `https://ex3-rbac-20235332.onrender.com/api/v1` (Backend trên Render).
- Muốn chạy Frontend với Backend ở máy local thì đổi lại thành `http://localhost:3001/api/v1` và mở bằng Live Server.

### Backend: Render (Web Service) và MongoDB Atlas

GitHub Pages chỉ phục vụ file tĩnh, nên Backend cần chạy ở một nơi khác, ví dụ Render.

1. MongoDB Atlas: vào **Network Access** và thêm `0.0.0.0/0` (Render không có IP cố định).
2. Render: chọn **New → Blueprint** và chọn repository này. Render đọc file `render.yaml` ở thư mục gốc repository rồi tạo Web Service:
   - **Root Directory:** `ex3_rbac/backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Render chỉ hỏi giá trị `MONGODB_URI`, vì `render.yaml` đã khai báo sẵn các biến còn lại: `JWT_SECRET` (Render tự sinh), `ACCESS_TOKEN_TTL=3600` và `CORS_ORIGINS=https://hoangblmixi.id.vn,http://127.0.0.1:5500,http://localhost:5500`. Không cần đặt `PORT` vì Render tự cấp.
4. Chạy seed một lần từ máy local, với `MONGODB_URI` trỏ tới Atlas và `SEED_PASSWORD` là mật khẩu riêng (không dùng mật khẩu mặc định cho bản online): `node seed.js`.
5. Đổi `API_BASE` trong `frontend/index.html` thành URL Render, rồi đẩy lên để GitHub Pages cập nhật.
