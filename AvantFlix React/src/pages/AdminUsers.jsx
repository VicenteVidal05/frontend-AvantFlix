import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import Input from "../components/atoms/Input";
import api from "../services/api";

const initialForm = {
  nombre: "",
  apellidoP: "",
  apellidoM: "",
  correo: "",
  direccion: "",
  idRol: "",
  idRegion: "",
  idComuna: "",
};

function AdminUsers({
  users = [],
  initialRoles = [],
  initialRegions = [],
  initialCommunes = [],
}) {
  const [usersList, setUsersList] = useState(users);
  const [rolesList, setRolesList] = useState(initialRoles);
  const [regionsList, setRegionsList] = useState(initialRegions);
  const [communesList, setCommunesList] = useState(initialCommunes);
  const [loading, setLoading] = useState(users.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const getUserId = (u) => u.idUsuario ?? u.id;
  const getRoleId = (r) => r.idRol ?? r.id;
  const getRoleName = (r) => r.rol || r.nombre || "";
  const getRegionId = (r) => r.idRegion ?? r.id;
  const getRegionName = (r) => r.region || r.nombre || "";
  const getCommuneId = (c) => c.idComuna ?? c.id;
  const getCommuneName = (c) => c.comuna || c.nombre || "";

  useEffect(() => {
    if (users.length > 0) {
      setUsersList(users);
      setLoading(false);
    }
  }, [users]);

  useEffect(() => {
    if (initialRoles.length > 0) setRolesList(initialRoles);
  }, [initialRoles]);

  useEffect(() => {
    if (initialRegions.length > 0) setRegionsList(initialRegions);
  }, [initialRegions]);

  useEffect(() => {
    if (initialCommunes.length > 0) setCommunesList(initialCommunes);
  }, [initialCommunes]);

  useEffect(() => {
    if (users.length > 0 && initialRoles.length > 0) return;

    let active = true;
    const loadData = async () => {
      try {
        if (users.length === 0) setLoading(true);
        const [uRes, rRes, regRes, cRes] = await Promise.allSettled([
          users.length === 0
            ? api.get("/usuarios")
            : Promise.resolve({ data: users }),
          initialRoles.length === 0
            ? api.get("/roles")
            : Promise.resolve({ data: initialRoles }),
          initialRegions.length === 0
            ? api.get("/regiones")
            : Promise.resolve({ data: initialRegions }),
          initialCommunes.length === 0
            ? api.get("/comunas")
            : Promise.resolve({ data: initialCommunes }),
        ]);

        if (!active) return;
        if (uRes.status === "fulfilled" && Array.isArray(uRes.value.data))
          setUsersList(uRes.value.data);
        if (rRes.status === "fulfilled" && Array.isArray(rRes.value.data))
          setRolesList(rRes.value.data);
        if (regRes.status === "fulfilled" && Array.isArray(regRes.value.data))
          setRegionsList(regRes.value.data);
        if (cRes.status === "fulfilled" && Array.isArray(cRes.value.data))
          setCommunesList(cRes.value.data);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  function resolveRoleLabel(u) {
    if (typeof u.rol === "string" && u.rol) return u.rol;
    if (u.rol?.rol || u.rol?.nombre) return u.rol.rol || u.rol.nombre;
    if (u.role) return u.role;
    const found = rolesList.find(
      (r) => Number(getRoleId(r)) === Number(u.idRol),
    );
    return found ? getRoleName(found) : "USER";
  }

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === "idRegion") {
      setFormData((prev) => ({
        ...prev,
        idRegion: value,
        idComuna: "",
      }));
      setErrors((prev) => ({
        ...prev,
        idRegion: undefined,
        idComuna: undefined,
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleOpenCreate() {
    setEditingUser(null);
    setFormData({
      ...initialForm,
      idRol: rolesList.length > 0 ? String(getRoleId(rolesList[0])) : "",
      idRegion: "",
      idComuna: "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(u) {
    setEditingUser(u);
    const currentCommuneId =
      u.idComuna ?? u.comuna?.idComuna ?? u.comuna?.id ?? "";
    const matchedCommune = communesList.find(
      (c) => Number(getCommuneId(c)) === Number(currentCommuneId),
    );
    const resolvedRegionId =
      u.idRegion ??
      u.region?.idRegion ??
      matchedCommune?.idRegion ??
      matchedCommune?.region?.idRegion ??
      "";

    setFormData({
      nombre: u.nombre || u.name || "",
      apellidoP: u.apellidoP || "",
      apellidoM: u.apellidoM || "",
      correo: u.correo || u.email || "",
      direccion: u.direccion || "",
      idRol: String(u.idRol ?? u.rol?.idRol ?? ""),
      idRegion: String(resolvedRegionId),
      idComuna: resolvedRegionId ? String(currentCommuneId) : "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingUser(null);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (!formData.apellidoP.trim()) {
      newErrors.apellidoP = "El apellido paterno es obligatorio";
    }
    if (!formData.apellidoM.trim()) {
      newErrors.apellidoM = "El apellido materno es obligatorio";
    }
    if (!formData.correo.trim()) newErrors.correo = "El correo es obligatorio";
    if (!formData.direccion.trim()) {
      newErrors.direccion = "La dirección es obligatoria";
    }
    if (!formData.idRol) newErrors.idRol = "Selecciona un rol";
    if (!formData.idRegion) newErrors.idRegion = "Selecciona una región";
    if (!formData.idComuna) newErrors.idComuna = "Selecciona una comuna";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      nombre: formData.nombre.trim(),
      apellidoP: formData.apellidoP.trim(),
      apellidoM: formData.apellidoM.trim(),
      correo: formData.correo.trim(),
      clave: editingUser?.clave || editingUser?.password || "Avantflix123",
      direccion: formData.direccion.trim(),
      idRol: Number(formData.idRol),
      idComuna: Number(formData.idComuna),
    };

    try {
      setSubmitting(true);
      if (editingUser) {
        const id = getUserId(editingUser);
        const res = await api.put(`/usuarios/${id}`, payload);
        const updated = res.data || { ...editingUser, ...payload };
        setUsersList((prev) =>
          prev.map((u) => (getUserId(u) === id ? updated : u)),
        );
      } else {
        const res = await api.post("/usuarios", payload);
        const created = res.data || { idUsuario: Date.now(), ...payload };
        setUsersList((prev) => [...prev, created]);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar usuario:", err.response?.data || err);
      setErrors({
        general:
          err.response?.data?.message || "No se pudo guardar el usuario.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      setUsersList((prev) => prev.filter((u) => getUserId(u) !== id));
    } catch (err) {
      console.error("Error al eliminar usuario:", err.response?.data || err);
      alert("No se pudo eliminar el usuario.");
    }
  }

  const columns = [
    { key: "id", header: "#", render: (u) => getUserId(u) },
    {
      key: "nombre",
      header: "Nombre",
      className: "fw-semibold",
      render: (u) =>
        [u.nombre || u.name, u.apellidoP, u.apellidoM]
          .filter(Boolean)
          .join(" "),
    },
    { key: "correo", header: "Correo", render: (u) => u.correo || u.email },
    {
      key: "rol",
      header: "Rol",
      render: (u) => <Badge variant="danger">{resolveRoleLabel(u)}</Badge>,
    },
  ];

  const filteredCommunes = formData.idRegion
    ? communesList.filter(
        (c) =>
          Number(c.idRegion ?? c.region?.idRegion ?? c.region?.id) ===
          Number(formData.idRegion),
      )
    : [];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Usuarios"
            createButtonLabel="+ Nuevo Usuario"
            onCreate={handleOpenCreate}
            columns={columns}
            data={usersList}
            getRowId={getUserId}
            loading={loading}
            loadingMessage="Cargando usuarios..."
            emptyMessage="No hay usuarios registrados."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                {errors.general && (
                  <div className="alert alert-danger py-2">
                    {errors.general}
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-4">
                    <Input
                      name="nombre"
                      label="Nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      error={errors.nombre}
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      name="apellidoP"
                      label="Apellido Paterno"
                      value={formData.apellidoP}
                      onChange={handleChange}
                      error={errors.apellidoP}
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      name="apellidoM"
                      label="Apellido Materno"
                      value={formData.apellidoM}
                      onChange={handleChange}
                      error={errors.apellidoM}
                    />
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <Input
                      name="correo"
                      type="email"
                      label="Correo Electrónico"
                      value={formData.correo}
                      onChange={handleChange}
                      error={errors.correo}
                    />
                  </div>
                  <div className="col-md-6">
                    <Input
                      name="direccion"
                      label="Dirección"
                      placeholder="Ej: Av. Bernardo O'Higgins 123"
                      value={formData.direccion}
                      onChange={handleChange}
                      error={errors.direccion}
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label">Rol</label>
                    <select
                      name="idRol"
                      className={`form-select ${errors.idRol ? "is-invalid" : ""}`}
                      value={formData.idRol}
                      onChange={handleChange}
                    >
                      <option value="">Selecciona rol...</option>
                      {rolesList.map((r) => (
                        <option key={getRoleId(r)} value={getRoleId(r)}>
                          {getRoleName(r)}
                        </option>
                      ))}
                    </select>
                    {errors.idRol && (
                      <div className="invalid-feedback">{errors.idRol}</div>
                    )}
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Región</label>
                    <select
                      name="idRegion"
                      className={`form-select ${errors.idRegion ? "is-invalid" : ""}`}
                      value={formData.idRegion}
                      onChange={handleChange}
                    >
                      <option value="">Selecciona región...</option>
                      {regionsList.map((r) => (
                        <option key={getRegionId(r)} value={getRegionId(r)}>
                          {getRegionName(r)}
                        </option>
                      ))}
                    </select>
                    {errors.idRegion && (
                      <div className="invalid-feedback">{errors.idRegion}</div>
                    )}
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Comuna</label>
                    <select
                      name="idComuna"
                      className={`form-select ${errors.idComuna ? "is-invalid" : ""}`}
                      value={formData.idComuna}
                      onChange={handleChange}
                      disabled={!formData.idRegion}
                    >
                      <option value="">
                        {formData.idRegion
                          ? "Selecciona comuna..."
                          : "Primero selecciona una región..."}
                      </option>
                      {filteredCommunes.map((c) => (
                        <option key={getCommuneId(c)} value={getCommuneId(c)}>
                          {getCommuneName(c)}
                        </option>
                      ))}
                    </select>
                    {errors.idComuna && (
                      <div className="invalid-feedback">{errors.idComuna}</div>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="danger"
                  className="w-100 avantflix-btn-primary mt-2"
                  disabled={submitting}
                >
                  {submitting
                    ? "Guardando..."
                    : editingUser
                      ? "Guardar Cambios"
                      : "Crear Usuario"}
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
