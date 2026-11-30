import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import Input from "../components/atoms/Input";
import api from "../services/api";

function AdminTags({ initialTags = [], onTagsChange }) {
  const [tagsList, setTagsList] = useState(initialTags);
  const [loading, setLoading] = useState(initialTags.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [nombreTag, setNombreTag] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getTagId = (t) => t.idTag ?? t.id;
  const getTagName = (t) => t.tag || t.nombre || "";

  useEffect(() => {
    if (initialTags.length > 0) {
      setTagsList(initialTags);
      setLoading(false);
    }
  }, [initialTags]);

  useEffect(() => {
    if (initialTags.length > 0) return;

    let active = true;
    const loadTags = async () => {
      try {
        setLoading(true);
        const res = await api.get("/tags");
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setTagsList(data);
        onTagsChange?.(data);
      } catch (err) {
        console.error("Error al cargar tags:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTags();
    return () => {
      active = false;
    };
  }, []);

  function handleOpenCreate() {
    setEditingTag(null);
    setNombreTag("");
    setError("");
    setShowModal(true);
  }

  function handleOpenEdit(tagObj) {
    setEditingTag(tagObj);
    setNombreTag(getTagName(tagObj));
    setError("");
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingTag(null);
    setNombreTag("");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nombreTag.trim()) {
      setError("El nombre del tag es obligatorio");
      return;
    }

    const cleanName = nombreTag.trim();
    const payload = { tag: cleanName, nombre: cleanName };

    try {
      setSubmitting(true);
      if (editingTag) {
        const id = getTagId(editingTag);
        const res = await api.put(`/tags/${id}`, {
          idTag: Number(id),
          ...payload,
        });
        const updated = res.data || { ...editingTag, ...payload };
        const updatedList = tagsList.map((t) =>
          getTagId(t) === id ? updated : t,
        );
        setTagsList(updatedList);
        onTagsChange?.(updatedList);
      } else {
        const res = await api.post("/tags", payload);
        const created = res.data || { idTag: Date.now(), ...payload };
        const updatedList = [...tagsList, created];
        setTagsList(updatedList);
        onTagsChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar tag:", err);
      setError("Error al guardar el tag.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este tag?")) return;
    try {
      await api.delete(`/tags/${id}`);
      const updatedList = tagsList.filter((t) => getTagId(t) !== id);
      setTagsList(updatedList);
      onTagsChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar tag:", err);
      alert(
        "No se pudo eliminar el tag. Verifica si está asociado a algún blog.",
      );
    }
  }

  const columns = [
    { key: "id", header: "#", render: (t) => getTagId(t) },
    {
      key: "tag",
      header: "Tag",
      render: (t) => <Badge variant="danger">{getTagName(t)}</Badge>,
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Tags"
            createButtonLabel="+ Nuevo Tag"
            onCreate={handleOpenCreate}
            columns={columns}
            data={tagsList}
            getRowId={getTagId}
            loading={loading}
            loadingMessage="Cargando tags..."
            emptyMessage="No hay tags registrados."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingTag ? "Editar Tag" : "Nuevo Tag"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                <Input
                  name="tag"
                  label="Nombre del Tag"
                  placeholder="Ej: Noticias, Reseñas, Estrenos..."
                  value={nombreTag}
                  onChange={(e) => setNombreTag(e.target.value)}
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
                    : editingTag
                      ? "Guardar Cambios"
                      : "Guardar Tag"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminTags;
