require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem vai trò và quyền của vai trò"],
  ["roles:create", "Tạo vai trò"],
  ["roles:update", "Sửa vai trò, thay bộ quyền của vai trò"],
  ["roles:delete", "Xóa vai trò"],
  ["roles:assign", "Gán / gỡ vai trò cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({ code, resource: code.split(":")[0], action: code.split(":")[1], description }));

// Vai trò hệ thống theo ma trận quyền ở mục II.1.5 + 1 vai trò tự tạo (không phải hệ thống)
const ROLES = [
  { code: "super-admin", name: "Quản trị viên tối cao", isSystem: true, permissions: PERMISSIONS.map((p) => p.code) },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    isSystem: true,
    permissions: ["users:read", "users:create", "users:update", "roles:read", "roles:assign", "permissions:read"],
  },
  { code: "auditor", name: "Kiểm toán viên", isSystem: true, permissions: ["users:read", "roles:read", "permissions:read"] },
  { code: "member", name: "Thành viên", isSystem: true, permissions: [] },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Hỗ trợ xem danh sách người dùng",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

// Mật khẩu chung cho tài khoản seed. Trên bản online đặt SEED_PASSWORD riêng trong .env (không commit).
const PASSWORD = process.env.SEED_PASSWORD || "Admin@2026";

// Dữ liệu tối thiểu (mục III.1.11). Bản thân ở vị trí đầu tiên.
// TODO: thay các dòng "Thành viên nhóm BTL" và "Bạn ngồi cạnh" bằng họ tên, email THẬT.
const USERS = [
  { email: "hoang.bl235332@sis.hust.edu.vn", fullName: "Bùi Lê Hoàng", roles: ["super-admin"] },
  // Thành viên nhóm BTL: ít nhất 1 user-manager, 1 auditor
  { email: "thanhvien1.btl@sis.hust.edu.vn", fullName: "Thành viên nhóm BTL 1", roles: ["user-manager"] },
  { email: "thanhvien2.btl@sis.hust.edu.vn", fullName: "Thành viên nhóm BTL 2", roles: ["auditor"] },
  // Các bạn ngồi xung quanh: member (1 bạn mang thêm vai trò tự tạo "tro-giang")
  { email: "bancanh1@sis.hust.edu.vn", fullName: "Bạn ngồi cạnh 1", roles: ["member", "tro-giang"] },
  { email: "bancanh2@sis.hust.edu.vn", fullName: "Bạn ngồi cạnh 2", roles: ["member"] },
  { email: "bancanh3@sis.hust.edu.vn", fullName: "Bạn ngồi cạnh 3", roles: ["member"] },
  // 4 tài khoản riêng cho giảng viên kiểm tra bản online
  { email: "gv.admin@sis.hust.edu.vn", fullName: "Giảng viên Admin", roles: ["super-admin"] },
  { email: "gv.manager@sis.hust.edu.vn", fullName: "Giảng viên Manager", roles: ["user-manager"] },
  { email: "gv.auditor@sis.hust.edu.vn", fullName: "Giảng viên Auditor", roles: ["auditor"] },
  { email: "gv.member@sis.hust.edu.vn", fullName: "Giảng viên Member", roles: ["member"] },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Permission.deleteMany({}), Role.deleteMany({}), User.deleteMany({})]);
  await Promise.all([Permission.init(), Role.init(), User.init()]); // tạo unique index

  await Permission.insertMany(PERMISSIONS);
  const roles = await Role.insertMany(ROLES);
  const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

  // Tạo theo thứ tự ngược để người đầu tiên của USERS có createdAt mới nhất,
  // tức là đứng đầu danh sách (sắp xếp mặc định -createdAt).
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  for (const u of [...USERS].reverse()) {
    await User.create({
      email: u.email,
      fullName: u.fullName,
      phone: u.phone ?? null,
      passwordHash,
      roles: u.roles.map((code) => roleId[code]),
    });
    await new Promise((r) => setTimeout(r, 5)); // tách createdAt giữa các user
  }

  console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} vai trò, ${USERS.length} người dùng.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed lỗi:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
