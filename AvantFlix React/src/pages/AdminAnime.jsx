import { useState } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";

const initialForm = {
  titulo: "",
  temporada: "",
  genero: "",
  sinopsis: "",
  imagenUrl: "",
  episodios: 12,
  calificacion: 8,
  idsProductos: [],
};

function AdminAnime({ animes = [], products = [], onAdd, onEdit, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingAnime, setEditingAnime] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const getAnimeId = (a) => a.idAnime ?? a.id;

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleProductToggle(productId) {
    const idNum = Number(productId);
    setFormData((prev) => {
      const exists = prev.idsProductos.includes(idNum);
      return {
        ...prev,
        idsProductos: exists
          ? prev.idsProductos.filter((id) => id !== idNum)
          : [...prev.idsProductos, idNum],
      };
    });
  }

  function handleOpenCreate() {
    setEditingAnime(null);
    setFormData(initialForm);
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(animeObj) {
    setEditingAnime(animeObj);

    const existingIds = Array.isArray(animeObj.idsProductos)
      ? animeObj.idsProductos.map(Number)
      : Array.isArray(animeObj.productos)
        ? animeObj.productos.map((p) => Number(p.idProducto ?? p.id))
        : [];

    setFormData({
      titulo: animeObj.titulo || animeObj.nombre || "",
      temporada: animeObj.temporada || "",
      genero: animeObj.genero || "",
      sinopsis: animeObj.sinopsis || animeObj.descripcion || "",
      imagenUrl: animeObj.imagenUrl || "",
      episodios: animeObj.episodios ?? 12,
      calificacion: animeObj.calificacion ?? 8,
      idsProductos: existingIds,
    });
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingAnime(null);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!formData.titulo.trim()) newErrors.titulo = "El título es obligatorio";
    if (!formData.temporada.trim()) {
      newErrors.temporada = "La temporada es obligatoria";
    }
    if (!formData.genero.trim()) newErrors.genero = "El género es obligatorio";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Contrato exacto esperado por Swagger POST /api/v1/animes
    const payload = {
      titulo: formData.titulo.trim(),
      temporada: formData.temporada.trim(),
      genero: formData.genero.trim(),
      sinopsis: formData.sinopsis.trim(),
      imagenUrl: formData.imagenUrl.trim(),
      episodios: Number(formData.episodios || 0),
      calificacion: Number(formData.calificacion || 0),
      idsProductos: formData.idsProductos.map(Number),
    };

    try {
      setSubmitting(true);
      if (editingAnime) {
        const id = getAnimeId(editingAnime);
        await onEdit?.({ idAnime: Number(id), ...payload });
      } else {
        await onAdd?.(payload);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar anime:", err.response?.data || err);
      setErrors({
        general:
          err.response?.data?.message ||
          "Error al guardar el anime. Revisa los datos ingresados.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este anime?")) return;
    await onDelete?.(id);
  }

  const columns = [
    { key: "id", header: "#", render: (a) => getAnimeId(a) },
    {
      key: "titulo",
      header: "Título",
      className: "fw-semibold",
      render: (a) => a.titulo || a.nombre,
    },
    {
      key: "temporada",
      header: "Temporada",
      render: (a) => a.temporada || "-",
    },
    { key: "genero", header: "Género", render: (a) => a.genero || "-" },
    {
      key: "episodios",
      header: "Episodios",
      render: (a) => a.episodios ?? "-",
    },
    {
      key: "calificacion",
      header: "Calificación",
      render: (a) =>
        a.calificacion !== undefined ? `${a.calificacion}/10` : "-",
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Catálogo Anime"
            createButtonLabel="+ Nuevo Anime"
            onCreate={handleOpenCreate}
            columns={columns}
            data={animes}
            getRowId={getAnimeId}
            emptyMessage="No hay animes registrados en el catálogo."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingAnime ? "Editar Anime" : "Nuevo Anime"}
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
                  <div className="col-md-7">
                    <Input
                      name="titulo"
                      label="Título"
                      placeholder="Ej: Attack on Titan"
                      value={formData.titulo}
                      onChange={handleChange}
                      error={errors.titulo}
                    />
                  </div>
                  <div className="col-md-5">
                    <Input
                      name="temporada"
                      label="Temporada"
                      placeholder="Ej: Otoño 2026 / Temporada 1"
                      value={formData.temporada}
                      onChange={handleChange}
                      error={errors.temporada}
                    />
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <Input
                      name="genero"
                      label="Género"
                      placeholder="Ej: Acción, Fantasía"
                      value={formData.genero}
                      onChange={handleChange}
                      error={errors.genero}
                    />
                  </div>
                  <div className="col-md-3">
                    <Input
                      name="episodios"
                      type="number"
                      min="1"
                      label="Episodios"
                      value={formData.episodios}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-3">
                    <Input
                      name="calificacion"
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      label="Calificación (0-10)"
                      value={formData.calificacion}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <Input
                  name="imagenUrl"
                  label="URL de Portada"
                  placeholder="https://..."
                  value={formData.imagenUrl}
                  onChange={handleChange}
                />

                <div className="mb-3">
                  <label className="form-label">Sinopsis</label>
                  <textarea
                    name="sinopsis"
                    rows="3"
                    className="form-control"
                    placeholder="Resumen de la historia..."
                    value={formData.sinopsis}
                    onChange={handleChange}
                  />
                </div>

                {products.length > 0 && (
                  <div className="mb-3">
                    <label className="form-label">
                      Productos relacionados (opcional)
                    </label>
                    <div
                      className="border border-secondary rounded p-2"
                      style={{ maxHeight: "140px", overflowY: "auto" }}
                    >
                      {products.map((prod) => {
                        const prodId = Number(prod.idProducto ?? prod.id);
                        return (
                          <div key={prodId} className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id={`anime-prod-${prodId}`}
                              checked={formData.idsProductos.includes(prodId)}
                              onChange={() => handleProductToggle(prodId)}
                            />
                            <label
                              className="form-check-label"
                              htmlFor={`anime-prod-${prodId}`}
                            >
                              {prod.nombre || prod.nombreProducto}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="danger"
                  className="w-100 avantflix-btn-primary mt-2"
                  disabled={submitting}
                >
                  {submitting
                    ? "Guardando..."
                    : editingAnime
                      ? "Guardar Cambios"
                      : "Guardar Anime"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminAnime;
