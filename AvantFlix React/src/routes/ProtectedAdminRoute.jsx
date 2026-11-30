import { Navigate } from "react-router-dom";

export function getUserRoleName(user) {
  if (!user) return "";
  if (typeof user.role === "string") return user.role.toUpperCase();
  if (typeof user.rol === "string") return user.rol.toUpperCase();
  if (user.rol?.nombre) return user.rol.nombre.toUpperCase();
  if (user.nombreRol) return user.nombreRol.toUpperCase();
  return Number(user.idRol) === 1 ? "ADMIN" : "";
}

// Solo ADMIN
export function ProtectedAdminRoute({ user, children }) {
  const role = getUserRoleName(user);

  if (!user || !role.includes("ADMIN")) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// ADMIN o BLOGGER
export function ProtectedBloggerRoute({ user, children }) {
  const role = getUserRoleName(user);
  const canManageBlog = role.includes("ADMIN") || role.includes("BLOGGER");

  if (!user || !canManageBlog) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedAdminRoute;
