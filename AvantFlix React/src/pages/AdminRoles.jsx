import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import api from "../services/api";

function AdminRoles({ initialRoles = [], onRolesChange }) {
  const [rolesList, setRolesList] = useState(initialRoles);
  const [loading, setLoading] = useState(initialRoles.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [nombreRol, setNombreRol] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getRoleId = (r) => r.idRol ?? r.id;
  const getRoleName = (r) => r.rol || r.nombre || "";

  useEffect(() => {
    if (initialRoles.length > 0) {
      setRolesList(initialRoles);
      setLoading(false);
    }
  }, [initialRoles]);

  useEffect(() => {
    if (initialRoles.length > 0) return;

    let active = true;
    const loadRoles = async () => {
      try {
        setLoading(true);
        const res = await api.get("/roles");
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setRolesList(data);
        onRolesChange?.(data);
      } catch (err) {
        console.error("Error al cargar roles:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRoles();
    return () => {
      active = false;
    };
  }, []);

  function handleOpenCreate() {
    setEditingRole(null);
    setNombreRol("");
    setError("");
    setShowModal(true);
  }

  function handleOpenEdit(roleObj) {
    setEditingRole(roleObj);
    setNombreRol(getRoleName(roleObj));
    setError("");
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingRole(null);
    setNombreRol("");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nombreRol.trim()) {
      setError("El nombre del rol es obligatorio");
      return;
    }

    const cleanName = nombreRol.trim().toUpperCase();
    const payload = { rol: cleanName, nombre: cleanName };

    try {
      setSubmitting(true);
      if (editingRole) {
        const id = getRoleId(editingRole);
        const res = await api.put(`/roles/${id}`, {
          idRol: Number(id),
          ...payload,
        });
        const updated = res.data || { ...editingRole, ...payload };
        const updatedList = rolesList.map((r) =>
          getRoleId(r) === id ? updated : r,
        );
        setRolesList(updatedList);
        onRolesChange?.(updatedList);
      } else {
        const res = await api.post("/roles", payload);
        const created = res.data || { idRol: Date.now(), ...payload };
        const updatedList = [...rolesList, created];
        setRolesList(updatedList);
        onRolesChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar rol:", err);
      setError("Error al guardar el rol.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este rol?")) return;
    try {
      await api.delete(`/roles/${id}`);
      const updatedList = rolesList.filter((r) => getRoleId(r) !== id);
      setRolesList(updatedList);
      onRolesChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar rol:", err);
      alert("No se pudo eliminar el rol. Verifica si hay usuarios asignados.");
    }
  }

  const columns = [
    { key: "id", header: "#", render: (r) => getRoleId(r) },
    {
      key: "rol",
      header: "Rol",
      className: "fw-semibold",
      render: (r) => getRoleName(r),
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Roles"
            createButtonLabel="+ Nuevo Rol"
            onCreate={handleOpenCreate}
            columns={columns}
            data={rolesList}
            getRowId={getRoleId}
            loading={loading}
            loadingMessage="Cargando roles..."
            emptyMessage="No hay roles registrados."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingRole ? "Editar Rol" : "Nuevo Rol"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                <Input
                  name="rol"
                  label="Nombre del Rol"
                  placeholder="Ej: ADMIN, USER, BLOGGER..."
                  value={nombreRol}
                  onChange={(e) => setNombreRol(e.target.value)}
                  error={error}
                />

                <Button
                  type="submit"
                  variant="danger"
                  className="w-100 avantflix-btn-primary mt-2"
                  disabled={submitting}
                >
                  {submitting
                    ? "Guardando..."
                    : editingRole
                      ? "Guardar Cambios"
                      : "Guardar Rol"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminRoles;
