import { Nav } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import Text from "../atoms/Text";
import { getUserRoleName } from "../../routes/ProtectedAdminRoute";

function AdminSidebar({ user }) {
  const location = useLocation();

  let currentUser = user;
  if (!currentUser) {
    try {
      currentUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      currentUser = null;
    }
  }

  const role = getUserRoleName(currentUser);
  const isAdmin = role.includes("ADMIN");

  function getLinkClass(path) {
    const isActive = location.pathname === path;
    return `avantflix-sidebar-link ${isActive ? "active" : ""}`.trim();
  }

  return (
    <div className="admin-sidebar p-4">
      <Text variant="h5" className="mb-4 fw-bold avantflix-text-primary">
        {isAdmin ? "Admin Panel" : "Panel Blogger"}
      </Text>
      <Nav className="flex-column gap-2">
        {isAdmin && (
          <>
            <Nav.Link as={Link} to="/admin" className={getLinkClass("/admin")}>
              Dashboard
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/anime"
              className={getLinkClass("/admin/anime")}
            >
              Catálogo Anime
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/store"
              className={getLinkClass("/admin/store")}
            >
              Tienda
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/orders"
              className={getLinkClass("/admin/orders")}
            >
              Pedidos
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/users"
              className={getLinkClass("/admin/users")}
            >
              Usuarios
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/roles"
              className={getLinkClass("/admin/roles")}
            >
              Roles
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/regions"
              className={getLinkClass("/admin/regions")}
            >
              Regiones
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/communes"
              className={getLinkClass("/admin/communes")}
            >
              Comunas
            </Nav.Link>
          </>
        )}

        <Nav.Link
          as={Link}
          to="/admin/blogs"
          className={getLinkClass("/admin/blogs")}
        >
          Blogs
        </Nav.Link>
        <Nav.Link
          as={Link}
          to="/admin/tags"
          className={getLinkClass("/admin/tags")}
        >
          Tags
        </Nav.Link>
        <Nav.Link
          as={Link}
          to="/admin/categories"
          className={getLinkClass("/admin/categories")}
        >
          Categorías
        </Nav.Link>
      </Nav>
    </div>
  );
}

export default AdminSidebar;
