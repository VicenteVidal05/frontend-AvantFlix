import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import Text from "../components/atoms/Text";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import Input from "../components/atoms/Input";
import api from "../services/api";

const initialForm = {
  nombre: "",
  apellidoP: "",
  apellidoM: "",
  correo: "",
  clave: "",
  direccion: "",
  idRol: "2",
  idComuna: "1",
};

function AdminUsers({ users = [] }) {
  const [usersList, setUsersList] = useState(users);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setUsersList(Array.isArray(users) ? users : []);
  }, [users]);

  const getUserId = (u) => u.idUsuario ?? u.id;
  const getFullName = (u) =>
    [u.nombre, u.apellidoP, u.apellidoM].filter(Boolean).join(" ") ||
    u.name ||
    "Sin nombre";
  const getUserEmail = (u) => u.correo || u.email || "";
  const getUserRole = (u) => {
    if (u.nombreRol) return u.nombreRol.toUpperCase();
    if (u.rol?.nombre) return u.rol.nombre.toUpperCase();
    if (typeof u.rol === "string") return u.rol.toUpperCase();
    if (typeof u.role === "string") return u.role.toUpperCase();
    return Number(u.idRol) === 1 ? "ADMIN" : "USER";
  };
  const isUserActive = (u) =>
    u.activo !== undefined
      ? u.activo
      : u.active !== undefined
        ? u.active
        : true;

  async function handleToggleStatus(userObj) {
    const id = getUserId(userObj);
    const nextStatus = !isUserActive(userObj);

    try {
      await api.put(`/usuarios/${id}`, {
        ...userObj,
        activo: nextStatus,
      });
      setUsersList((prev) =>
        prev.map((u) =>
          getUserId(u) === id ? { ...u, activo: nextStatus } : u,
        ),
      );
    } catch (err) {
      console.error("Error al cambiar estado del usuario:", err);
      setUsersList((prev) =>
        prev.map((u) =>
          getUserId(u) === id ? { ...u, activo: nextStatus } : u,
        ),
      );
    }
  }

  async function handleDeleteUser(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;

    try {
      await api.delete(`/usuarios/${id}`);
      setUsersList((prev) => prev.filter((u) => getUserId(u) !== id));
    } catch (err) {
      console.error("Error al eliminar usuario:", err);
      alert(
        "No se pudo eliminar el usuario. Verifica si tiene un carrito o pedidos asociados en la base de datos.",
      );
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleOpenModal() {
    setFormData(initialForm);
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleAddUser(e) {
    e.preventDefault();

    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (!formData.apellidoP.trim())
      newErrors.apellidoP = "El apellido paterno es obligatorio";
    if (!formData.apellidoM.trim())
      newErrors.apellidoM = "El apellido materno es obligatorio";
    if (!formData.correo.trim()) newErrors.correo = "El correo es obligatorio";
    if (!formData.clave.trim() || formData.clave.length < 4) {
      newErrors.clave = "La clave debe tener al menos 4 caracteres";
    }
    if (!formData.direccion.trim())
      newErrors.direccion = "La dirección es obligatoria";
    if (!formData.idRol || isNaN(Number(formData.idRol))) {
      newErrors.idRol = "Ingrese un ID de rol válido";
    }
    if (!formData.idComuna || isNaN(Number(formData.idComuna))) {
      newErrors.idComuna = "Ingrese un ID de comuna válido";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      nombre: formData.nombre.trim(),
      apellidoP: formData.apellidoP.trim(),
      apellidoM: formData.apellidoM.trim(),
      correo: formData.correo.trim(),
      clave: formData.clave,
      direccion: formData.direccion.trim(),
      idRol: Number(formData.idRol),
      idComuna: Number(formData.idComuna),
    };

    try {
      const response = await api.post("/usuarios", payload);
      const createdUser = response.data || {
        ...payload,
        idUsuario: Date.now(),
        activo: true,
      };
      setUsersList((prev) => [...prev, createdUser]);
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar el usuario:", err);
      setErrors({
        general:
          "Error al crear usuario. Verifica que el correo no esté repetido y que idRol / idComuna existan en la BD.",
      });
    }
  }

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div
        className="p-4 flex-grow-1"
        style={{ minHeight: "100vh", backgroundColor: "var(--color-bg-dark)" }}
      >
        <div className="container-fluid">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <Text variant="h2" className="avantflix-section-title mb-0">
              Gestión de Usuarios
            </Text>
            <Button variant="danger" onClick={handleOpenModal}>
              + Nuevo Usuario
            </Button>
          </div>

          <div className="table-responsive">
            <table className="table avantflix-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre Completo</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No hay usuarios registrados o cargando datos...
                    </td>
                  </tr>
                ) : (
                  usersList.map((u) => {
                    const id = getUserId(u);
                    const role = getUserRole(u);
                    const active = isUserActive(u);

                    return (
                      <tr key={id}>
                        <td>{id}</td>
                        <td>{getFullName(u)}</td>
                        <td>{getUserEmail(u)}</td>
                        <td>
                          <Badge
                            variant={role.includes("ADMIN") ? "danger" : "info"}
                          >
                            {role}
                          </Badge>
                        </td>
                        <td>
                          <Badge variant={active ? "success" : "secondary"}>
                            {active ? "Activo" : "Inactivo"}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-light"
                              onClick={() => handleToggleStatus(u)}
                            >
                              {active ? "Desactivar" : "Activar"}
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => handleDeleteUser(id)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header
              closeButton
              style={{
                backgroundColor: "var(--color-bg-card)",
                borderColor: "var(--color-border)",
                color: "var(--color-text-light)",
              }}
            >
              <Modal.Title>Crear Usuario</Modal.Title>
            </Modal.Header>
            <Modal.Body
              style={{
                backgroundColor: "var(--color-bg-card)",
                color: "var(--color-text-light)",
              }}
            >
              <form onSubmit={handleAddUser} className="avantflix-form-dark">
                {errors.general && (
                  <div className="alert alert-danger py-2">
                    {errors.general}
                  </div>
                )}
                <Input
                  name="nombre"
                  label="Nombre"
                  placeholder="Ej: Sofía"
                  value={formData.nombre}
                  onChange={handleChange}
                  error={errors.nombre}
                />
                <Input
                  name="apellidoP"
                  label="Apellido Paterno"
                  placeholder="Ej: Herrera"
                  value={formData.apellidoP}
                  onChange={handleChange}
                  error={errors.apellidoP}
                />
                <Input
                  name="apellidoM"
                  label="Apellido Materno"
                  placeholder="Ej: Muñoz"
                  value={formData.apellidoM}
                  onChange={handleChange}
                  error={errors.apellidoM}
                />
                <Input
                  name="correo"
                  type="email"
                  label="Correo electrónico"
                  placeholder="Ej: sofia@ejemplo.com"
                  value={formData.correo}
                  onChange={handleChange}
                  error={errors.correo}
                />
                <Input
                  name="clave"
                  type="password"
                  label="Clave"
                  placeholder="••••••••"
                  value={formData.clave}
                  onChange={handleChange}
                  error={errors.clave}
                />
                <Input
                  name="direccion"
                  label="Dirección"
                  placeholder="Ej: Av. Providencia 1234"
                  value={formData.direccion}
                  onChange={handleChange}
                  error={errors.direccion}
                />
                <Input
                  name="idRol"
                  type="number"
                  label="ID Rol (Ej: 1 = Admin, 2 = Usuario)"
                  placeholder="2"
                  value={formData.idRol}
                  onChange={handleChange}
                  error={errors.idRol}
                />
                <Input
                  name="idComuna"
                  type="number"
                  label="ID Comuna"
                  placeholder="1"
                  value={formData.idComuna}
                  onChange={handleChange}
                  error={errors.idComuna}
                />
                <Button type="submit" variant="danger" className="w-100 mt-2">
                  Guardar Usuario
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminUsers;
