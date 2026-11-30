import { useState } from "react";
import { Modal } from "react-bootstrap";
import Text from "../atoms/Text";
import Button from "../atoms/Button";
import Input from "../atoms/Input";

const initialForm = {
  nombre: "",
  precio: "",
  descuento: 0,
  stock: "",
  idCategoria: "",
  imagenUrl: "",
  descripcion: "",
};

function AdminProductTable({
  products = [],
  categories = [],
  onAdd,
  onEdit,
  onDelete,
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const getProductId = (p) => p.idProducto ?? p.id;
  const getCategoryId = (c) => c.idCategoria ?? c.id;
  const getCategoryName = (c) =>
    c.categoria || c.nombre || `Categoría #${getCategoryId(c)}`;

  function resolveCategoryLabel(product) {
    if (product.nombreCategoria) return product.nombreCategoria;
    if (typeof product.categoria === "string" && product.categoria) {
      return product.categoria;
    }
    if (product.categoria?.categoria || product.categoria?.nombre) {
      return product.categoria.categoria || product.categoria.nombre;
    }
    const id = Number(
      product.idCategoria ??
        product.categoria?.idCategoria ??
        product.categoria?.id,
    );
    const found = categories.find((c) => Number(getCategoryId(c)) === id);
    return found ? getCategoryName(found) : "-";
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleOpenCreate() {
    setEditingProduct(null);
    setFormData({
      ...initialForm,
      idCategoria:
        categories.length > 0 ? String(getCategoryId(categories[0])) : "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(product) {
    setEditingProduct(product);

    const matchedCategory = categories.find(
      (c) =>
        getCategoryName(c).toLowerCase() ===
        resolveCategoryLabel(product).toLowerCase(),
    );
    const resolvedCategoryId =
      product.idCategoria ??
      product.categoria?.idCategoria ??
      product.categoria?.id ??
      (matchedCategory ? getCategoryId(matchedCategory) : "");

    setFormData({
      nombre: product.nombre || product.nombreProducto || "",
      precio: product.precio ?? product.precioUnitario ?? "",
      descuento: product.descuento ?? 0,
      stock: product.stock ?? "",
      idCategoria: String(resolvedCategoryId),
      imagenUrl: product.imagenUrl || "",
      descripcion: product.descripcion || "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingProduct(null);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (!formData.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (formData.precio === "" || Number(formData.precio) < 0) {
      newErrors.precio = "Ingresa un precio válido";
    }
    if (
      formData.descuento === "" ||
      Number(formData.descuento) < 0 ||
      Number(formData.descuento) > 100
    ) {
      newErrors.descuento = "El descuento debe estar entre 0 y 100";
    }
    if (formData.stock === "" || Number(formData.stock) < 0) {
      newErrors.stock = "Ingresa un stock válido";
    }
    if (!formData.idCategoria) {
      newErrors.idCategoria = "Selecciona una categoría";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      nombre: formData.nombre.trim(),
      precio: Number(formData.precio),
      descuento: Number(formData.descuento || 0),
      stock: Number(formData.stock),
      idCategoria: Number(formData.idCategoria),
      imagenUrl: formData.imagenUrl.trim(),
      descripcion: formData.descripcion.trim(),
    };

    try {
      setSubmitting(true);
      if (editingProduct) {
        const id = getProductId(editingProduct);
        await onEdit?.({
          ...editingProduct,
          idProducto: Number(id),
          ...payload,
        });
      } else {
        await onAdd?.(payload);
      }
      handleCloseModal();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteClick(id) {
    if (!window.confirm("¿Seguro que deseas eliminar este producto?")) return;
    await onDelete?.(id);
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Text variant="h2" className="avantflix-section-title mb-0">
          Gestión de Tienda
        </Text>
        <Button
          variant="danger"
          className="avantflix-btn-primary"
          onClick={handleOpenCreate}
        >
          + Nuevo Producto
        </Button>
      </div>

      <div className="table-responsive">
        <table className="table avantflix-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Descuento</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No hay productos registrados.
                </td>
              </tr>
            ) : (
              products.map((prod) => {
                const id = getProductId(prod);
                const price = Number(prod.precio ?? prod.precioUnitario ?? 0);
                const discount = Number(prod.descuento ?? 0);
                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td className="fw-semibold">
                      {prod.nombre || prod.nombreProducto}
                    </td>
                    <td>{resolveCategoryLabel(prod)}</td>
                    <td>${price.toLocaleString("es-CL")}</td>
                    <td>{discount > 0 ? `${discount}%` : "-"}</td>
                    <td>{prod.stock ?? 0}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-light"
                          onClick={() => handleOpenEdit(prod)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleDeleteClick(id)}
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

      <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
        <Modal.Header closeButton className="avantflix-modal-header-dark">
          <Modal.Title>
            {editingProduct ? "Editar Producto" : "Nuevo Producto"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="avantflix-modal-body-dark">
          <form onSubmit={handleSubmit} className="avantflix-form-dark">
            <Input
              name="nombre"
              label="Nombre del Producto"
              placeholder="Ej: Figura Naruto Uzumaki"
              value={formData.nombre}
              onChange={handleChange}
              error={errors.nombre}
            />

            <div className="mb-3">
              <label className="form-label">Categoría</label>
              <select
                name="idCategoria"
                className={`form-select ${errors.idCategoria ? "is-invalid" : ""}`}
                value={formData.idCategoria}
                onChange={handleChange}
              >
                <option value="">Selecciona una categoría...</option>
                {categories.map((c) => {
                  const catId = getCategoryId(c);
                  return (
                    <option key={catId} value={catId}>
                      {getCategoryName(c)}
                    </option>
                  );
                })}
              </select>
              {errors.idCategoria && (
                <div className="invalid-feedback">{errors.idCategoria}</div>
              )}
            </div>

            <div className="row g-3">
              <div className="col-md-4">
                <Input
                  name="precio"
                  type="number"
                  label="Precio (CLP)"
                  placeholder="25990"
                  value={formData.precio}
                  onChange={handleChange}
                  error={errors.precio}
                />
              </div>
              <div className="col-md-4">
                <Input
                  name="descuento"
                  type="number"
                  label="Descuento (%)"
                  placeholder="0"
                  min="0"
                  max="100"
                  value={formData.descuento}
                  onChange={handleChange}
                  error={errors.descuento}
                />
              </div>
              <div className="col-md-4">
                <Input
                  name="stock"
                  type="number"
                  label="Stock disponible"
                  placeholder="10"
                  value={formData.stock}
                  onChange={handleChange}
                  error={errors.stock}
                />
              </div>
            </div>

            <Input
              name="imagenUrl"
              label="URL de Imagen"
              placeholder="https://..."
              value={formData.imagenUrl}
              onChange={handleChange}
            />

            <div className="mb-3">
              <label className="form-label">Descripción</label>
              <textarea
                name="descripcion"
                rows="3"
                className="form-control"
                placeholder="Detalles del producto..."
                value={formData.descripcion}
                onChange={handleChange}
              />
            </div>

            <Button
              type="submit"
              variant="danger"
              className="w-100 avantflix-btn-primary mt-2"
              disabled={submitting}
            >
              {submitting
                ? "Guardando..."
                : editingProduct
                  ? "Guardar Cambios"
                  : "Guardar Producto"}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default AdminProductTable;
