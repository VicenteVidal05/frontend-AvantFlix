import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import api from "../services/api";

const initialForm = {
  comuna: "",
  idRegion: "",
};

function AdminCommunes({
  initialCommunes = [],
  initialRegions = [],
  onCommunesChange,
}) {
  const [communesList, setCommunesList] = useState(initialCommunes);
  const [regionsList, setRegionsList] = useState(initialRegions);
  const [loading, setLoading] = useState(initialCommunes.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingCommune, setEditingCommune] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const getCommuneId = (c) => c.idComuna ?? c.id;
  const getCommuneName = (c) => c.comuna || c.nombre || "";
  const getRegionId = (reg) => reg.idRegion ?? reg.id;
  const getRegionName = (reg) => reg.region || reg.nombre || "";
  const getCommuneRegionId = (c) =>
    c.idRegion ?? c.region?.idRegion ?? c.region?.id ?? "";

  useEffect(() => {
    if (initialCommunes.length > 0) {
      setCommunesList(initialCommunes);
      setLoading(false);
    }
  }, [initialCommunes]);

  useEffect(() => {
    if (initialRegions.length > 0) {
      setRegionsList(initialRegions);
    }
  }, [initialRegions]);

  useEffect(() => {
    if (initialCommunes.length > 0 && initialRegions.length > 0) return;

    let active = true;
    const loadData = async () => {
      try {
        if (initialCommunes.length === 0) setLoading(true);
        const [communesRes, regionsRes] = await Promise.allSettled([
          initialCommunes.length === 0
            ? api.get("/comunas")
            : Promise.resolve({ data: initialCommunes }),
          initialRegions.length === 0
            ? api.get("/regiones")
            : Promise.resolve({ data: initialRegions }),
        ]);

        if (!active) return;
        if (
          communesRes.status === "fulfilled" &&
          Array.isArray(communesRes.value.data)
        ) {
          setCommunesList(communesRes.value.data);
          onCommunesChange?.(communesRes.value.data);
        }
        if (
          regionsRes.status === "fulfilled" &&
          Array.isArray(regionsRes.value.data)
        ) {
          setRegionsList(regionsRes.value.data);
        }
      } catch (err) {
        console.error("Error al cargar comunas:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  function resolveRegionLabel(c) {
    if (typeof c.region === "string" && c.region) return c.region;
    if (c.region?.region || c.region?.nombre) {
      return c.region.region || c.region.nombre;
    }
    if (c.nombreRegion) return c.nombreRegion;
    const regId = Number(getCommuneRegionId(c));
    const found = regionsList.find((r) => Number(getRegionId(r)) === regId);
    return found ? getRegionName(found) : "-";
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleOpenCreate() {
    setEditingCommune(null);
    setFormData({
      comuna: "",
      idRegion:
        regionsList.length > 0 ? String(getRegionId(regionsList[0])) : "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(commObj) {
    setEditingCommune(commObj);
    const matchedReg = regionsList.find(
      (r) =>
        getRegionName(r).toLowerCase() ===
        resolveRegionLabel(commObj).toLowerCase(),
    );
    const resolvedRegId =
      getCommuneRegionId(commObj) ||
      (matchedReg ? getRegionId(matchedReg) : "");

    setFormData({
      comuna: getCommuneName(commObj),
      idRegion: String(resolvedRegId),
    });
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingCommune(null);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!formData.comuna.trim()) {
      newErrors.comuna = "El nombre de la comuna es obligatorio";
    }
    if (!formData.idRegion) {
      newErrors.idRegion = "Selecciona una región";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const cleanName = formData.comuna.trim();
    const selectedRegion = regionsList.find(
      (r) => Number(getRegionId(r)) === Number(formData.idRegion),
    );

    const payload = {
      comuna: cleanName,
      nombre: cleanName,
      idRegion: Number(formData.idRegion),
    };

    try {
      setSubmitting(true);
      if (editingCommune) {
        const id = getCommuneId(editingCommune);
        const res = await api.put(`/comunas/${id}`, {
          idComuna: Number(id),
          ...payload,
        });
        const updated = res.data || {
          ...editingCommune,
          idComuna: id,
          ...payload,
          region: selectedRegion ? getRegionName(selectedRegion) : "",
        };
        const updatedList = communesList.map((c) =>
          getCommuneId(c) === id ? updated : c,
        );
        setCommunesList(updatedList);
        onCommunesChange?.(updatedList);
      } else {
        const res = await api.post("/comunas", payload);
        const created = res.data || {
          idComuna: Date.now(),
          ...payload,
          region: selectedRegion ? getRegionName(selectedRegion) : "",
        };
        const updatedList = [...communesList, created];
        setCommunesList(updatedList);
        onCommunesChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar comuna:", err);
      setErrors({
        general:
          err.response?.data?.message ||
          "Error al guardar la comuna. Verifica que no esté duplicada.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar esta comuna?")) return;
    try {
      await api.delete(`/comunas/${id}`);
      const updatedList = communesList.filter((c) => getCommuneId(c) !== id);
      setCommunesList(updatedList);
      onCommunesChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar comuna:", err);
      alert(
        "No se pudo eliminar la comuna. Verifica si tiene usuarios o direcciones asociadas.",
      );
    }
  }

  const columns = [
    { key: "id", header: "#", render: (c) => getCommuneId(c) },
    {
      key: "comuna",
      header: "Comuna",
      className: "fw-semibold",
      render: (c) => getCommuneName(c),
    },
    {
      key: "region",
      header: "Región",
      render: (c) => resolveRegionLabel(c),
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Comunas"
            createButtonLabel="+ Nueva Comuna"
            onCreate={handleOpenCreate}
            columns={columns}
            data={communesList}
            getRowId={getCommuneId}
            loading={loading}
            loadingMessage="Cargando comunas..."
            emptyMessage="No hay comunas registradas."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingCommune ? "Editar Comuna" : "Nueva Comuna"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                {errors.general && (
                  <div className="alert alert-danger py-2">
                    {errors.general}
                  </div>
                )}

                <Input
                  name="comuna"
                  label="Nombre de la Comuna"
                  placeholder="Ej: Talagante, Providencia..."
                  value={formData.comuna}
                  onChange={handleChange}
                  error={errors.comuna}
                />

                <div className="mb-3">
                  <label className="form-label">Región</label>
                  <select
                    name="idRegion"
                    className={`form-select ${errors.idRegion ? "is-invalid" : ""}`}
                    value={formData.idRegion}
                    onChange={handleChange}
                  >
                    <option value="">Selecciona una región...</option>
                    {regionsList.map((reg) => {
                      const regId = getRegionId(reg);
                      return (
                        <option key={regId} value={regId}>
                          {getRegionName(reg)}
                        </option>
                      );
                    })}
                  </select>
                  {errors.idRegion && (
                    <div className="invalid-feedback">{errors.idRegion}</div>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="danger"
                  className="w-100 avantflix-btn-primary mt-2"
                  disabled={submitting}
                >
                  {submitting
                    ? "Guardando..."
                    : editingCommune
                      ? "Guardar Cambios"
                      : "Guardar Comuna"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminCommunes;
