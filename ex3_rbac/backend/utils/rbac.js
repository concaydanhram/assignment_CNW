const Role = require("../models/Role");
const User = require("../models/User");

const SUPER_ADMIN = "super-admin";

// Những quyền trong danh sách mà người gọi KHÔNG có (dùng chống leo thang đặc quyền - BR-02)
const missingPermissions = (codes, myPermissions) => [...new Set(codes)].filter((c) => !myPermissions.has(c));

// BR-04: user có phải super-admin active cuối cùng không.
// Nếu truyền roleId: chỉ xét khi roleId chính là vai trò super-admin (dùng khi gỡ vai trò).
async function isLastSuperAdmin(user, roleId) {
  if (user.status !== "active") return false;
  const sa = await Role.findOne({ code: SUPER_ADMIN });
  if (!sa) return false;
  if (roleId !== undefined && String(roleId) !== String(sa._id)) return false;
  if (!user.roles.some((r) => String(r._id || r) === String(sa._id))) return false;
  const others = await User.countDocuments({ _id: { $ne: user._id }, status: "active", roles: sa._id });
  return others === 0;
}

module.exports = { missingPermissions, isLastSuperAdmin };
