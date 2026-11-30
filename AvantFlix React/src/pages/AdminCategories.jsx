import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import api from "../services/api";

function AdminCategories({ initialCategories = [], onCategoriesChange }) {
  const [categoriesList, setCategoriesList] = useState(initialCategories);
  const [loading, setLoading] = useState(initialCategories.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [nombreCategoria, setNombreCategoria] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getCategoryId = (c) => c.idCategoria ?? c.id;
  const getCategoryName = (c) => c.categoria || c.nombre || "";

  useEffect(() => {
    if (initialCategories.length > 0) {
      setCategoriesList(initialCategories);
      setLoading(false);
    }
  }, [initialCategories]);

  useEffect(() => {
    if (initialCategories.length > 0) return;

    let active = true;
    const loadCategories = async () => {
      try {
        setLoading(true);
        const res = await api.get("/categorias");
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : [];
        setCategoriesList(data);
        onCategoriesChange?.(data);
      } catch (err) {
        console.error("Error al cargar categorías:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  function handleOpenCreate() {
    setEditingCategory(null);
    setNombreCategoria("");
    setError("");
    setShowModal(true);
  }

  function handleOpenEdit(cat) {
    setEditingCategory(cat);
    setNombreCategoria(getCategoryName(cat));
    setError("");
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingCategory(null);
    setNombreCategoria("");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nombreCategoria.trim()) {
      setError("El nombre de la categoría es obligatorio");
      return;
    }

    const cleanName = nombreCategoria.trim();
    const payload = { categoria: cleanName, nombre: cleanName };

    try {
      setSubmitting(true);
      if (editingCategory) {
        const id = getCategoryId(editingCategory);
        const res = await api.put(`/categorias/${id}`, {
          idCategoria: Number(id),
          ...payload,
        });
        const updated = res.data || { ...editingCategory, ...payload };
        const updatedList = categoriesList.map((c) =>
          getCategoryId(c) === id ? updated : c,
        );
        setCategoriesList(updatedList);
        onCategoriesChange?.(updatedList);
      } else {
        const res = await api.post("/categorias", payload);
        const created = res.data || { idCategoria: Date.now(), ...payload };
        const updatedList = [...categoriesList, created];
        setCategoriesList(updatedList);
        onCategoriesChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar categoría:", err);
      setError("Error al guardar la categoría.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar esta categoría?")) return;
    try {
      await api.delete(`/categorias/${id}`);
      const updatedList = categoriesList.filter((c) => getCategoryId(c) !== id);
      setCategoriesList(updatedList);
      onCategoriesChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar categoría:", err);
      alert(
        "No se pudo eliminar la categoría. Verifica que no tenga productos asociados.",
      );
    }
  }

  const columns = [
    { key: "id", header: "#", render: (c) => getCategoryId(c) },
    {
      key: "categoria",
      header: "Categoría",
      className: "fw-semibold",
      render: (c) => getCategoryName(c),
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Categorías"
            createButtonLabel="+ Nueva Categoría"
            onCreate={handleOpenCreate}
            columns={columns}
            data={categoriesList}
            getRowId={getCategoryId}
            loading={loading}
            loadingMessage="Cargando categorías..."
            emptyMessage="No hay categorías registradas."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingCategory ? "Editar Categoría" : "Nueva Categoría"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                <Input
                  name="categoria"
                  label="Nombre de la Categoría"
                  placeholder="Ej: Figuras, Poleras, Accesorios..."
                  value={nombreCategoria}
                  onChange={(e) => setNombreCategoria(e.target.value)}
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
                    : editingCategory
                      ? "Guardar Cambios"
                      : "Guardar Categoría"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;
