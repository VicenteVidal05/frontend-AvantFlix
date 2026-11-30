import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import api from "../services/api";

function AdminRegions({ initialRegions = [], onRegionsChange }) {
  const [regionsList, setRegionsList] = useState(initialRegions);
  const [loading, setLoading] = useState(initialRegions.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [nombreRegion, setNombreRegion] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getRegionId = (r) => r.idRegion ?? r.id;
  const getRegionName = (r) => r.region || r.nombre || "";

  useEffect(() => {
    if (initialRegions.length > 0) {
      setRegionsList(initialRegions);
      setLoading(false);
    }
  }, [initialRegions]);

  useEffect(() => {
    if (initialRegions.length > 0) return;

    let active = true;
    const loadRegions = async () => {
      try {
        setLoading(true);
        const res = await api.get("/regiones");
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setRegionsList(data);
        onRegionsChange?.(data);
      } catch (err) {
        console.error("Error al cargar regiones:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRegions();
    return () => {
      active = false;
    };
  }, []);

  function handleOpenCreate() {
    setEditingRegion(null);
    setNombreRegion("");
    setError("");
    setShowModal(true);
  }

  function handleOpenEdit(regObj) {
    setEditingRegion(regObj);
    setNombreRegion(getRegionName(regObj));
    setError("");
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingRegion(null);
    setNombreRegion("");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nombreRegion.trim()) {
      setError("El nombre de la región es obligatorio");
      return;
    }

    const cleanName = nombreRegion.trim();
    const payload = { region: cleanName, nombre: cleanName };

    try {
      setSubmitting(true);
      if (editingRegion) {
        const id = getRegionId(editingRegion);
        const res = await api.put(`/regiones/${id}`, {
          idRegion: Number(id),
          ...payload,
        });
        const updated = res.data || { ...editingRegion, ...payload };
        const updatedList = regionsList.map((r) =>
          getRegionId(r) === id ? updated : r,
        );
        setRegionsList(updatedList);
        onRegionsChange?.(updatedList);
      } else {
        const res = await api.post("/regiones", payload);
        const created = res.data || { idRegion: Date.now(), ...payload };
        const updatedList = [...regionsList, created];
        setRegionsList(updatedList);
        onRegionsChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar región:", err);
      setError("Error al guardar la región.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar esta región?")) return;
    try {
      await api.delete(`/regiones/${id}`);
      const updatedList = regionsList.filter((r) => getRegionId(r) !== id);
      setRegionsList(updatedList);
      onRegionsChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar región:", err);
      alert(
        "No se pudo eliminar la región. Verifica si tiene comunas asociadas.",
      );
    }
  }

  const columns = [
    { key: "id", header: "#", render: (r) => getRegionId(r) },
    {
      key: "region",
      header: "Región",
      className: "fw-semibold",
      render: (r) => getRegionName(r),
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Regiones"
            createButtonLabel="+ Nueva Región"
            onCreate={handleOpenCreate}
            columns={columns}
            data={regionsList}
            getRowId={getRegionId}
            loading={loading}
            loadingMessage="Cargando regiones..."
            emptyMessage="No hay regiones registradas."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingRegion ? "Editar Región" : "Nueva Región"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                <Input
                  name="region"
                  label="Nombre de la Región"
                  placeholder="Ej: Región Metropolitana"
                  value={nombreRegion}
                  onChange={(e) => setNombreRegion(e.target.value)}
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
                    : editingRegion
                      ? "Guardar Cambios"
                      : "Guardar Región"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminRegions;
