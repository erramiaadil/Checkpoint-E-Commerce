export const ROLES = { customer: "Customer", staff: "Staff", admin: "Admin" };

// These only decide what the site shows. The server checks every request.
export const isAdmin = (user) => user?.role === "admin";
export const isStaff = (user) => isAdmin(user) || user?.role === "staff";
