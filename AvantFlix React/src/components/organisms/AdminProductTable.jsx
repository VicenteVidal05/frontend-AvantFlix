import { useState } from "react";
import { Table, Modal } from "react-bootstrap";
import Text from "../atoms/Text";
import Button from "../atoms/Button";
import Input from "../atoms/Input";
import Badge from "../atoms/Badge";

const initialForm = {
  nombre: "",
  precio: "",
  stock: "",
  nombreCategoria: "",
  idCategoria: "",
  idAnime: "",
  imagenUrl: "",
  descuento: "",
  descripcion: "",
};

function AdminProductTable({ products = [], onAdd, onEdit, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});

  function handleOpenAdd() {
    setEditingProduct(null);
    setFormData(initialForm);
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(product) {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre || "",
      precio: product.precio !== undefined ? product.precio : "",
      stock: product.stock !== undefined ? product.stock : "",
      nombreCategoria: product.nombreCategoria || "",
      idCategoria: product.idCategoria ?? "",
      idAnime: product.idAnime ?? "",
      imagenUrl: product.imagenUrl || "",
      descuento:
        product.descuento !== null && product.descuento !== undefined
          ? product.descuento
          : "",
      descripcion: product.descripcion || "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleClose() {
    setShowModal(false);
    setEditingProduct(null);
    setFormData(initialForm);
    setErrors({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (!String(formData.nombre).trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }
    if (formData.precio === "" || isNaN(Number(formData.precio))) {
      newErrors.precio = "Ingrese un precio válido";
    }
    if (formData.stock === "" || isNaN(Number(formData.stock))) {
      newErrors.stock = "Ingrese el stock";
    }
    if (!String(formData.nombreCategoria).trim() && !formData.idCategoria) {
      newErrors.nombreCategoria = "La categoría es obligatoria";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      nombre: String(formData.nombre).trim(),
      precio: Number(formData.precio),
      stock: Number(formData.stock),
      nombreCategoria: String(formData.nombreCategoria).trim(),
      ...(formData.idCategoria !== "" && {
        idCategoria: Number(formData.idCategoria),
      }),
      ...(formData.idAnime !== "" && { idAnime: Number(formData.idAnime) }),
      imagenUrl:
        String(formData.imagenUrl).trim() ||
        "https://placehold.co/300x300/1a1a1a/ffffff?text=Producto",
      descuento: formData.descuento !== "" ? Number(formData.descuento) : 0,
      descripcion:
        String(formData.descripcion || "").trim() || "Sin descripción",
    };

    if (editingProduct) {
      onEdit({ ...editingProduct, ...payload });
    } else {
      onAdd(payload);
    }
    handleClose();
  }

  function getStockBadge(stock) {
    const stockNum = Number(stock);
    if (stockNum === 0) {
      return <Badge variant="secondary">Sin stock</Badge>;
    }
    if (stockNum <= 5) {
      return <Badge variant="warning">Crítico ({stockNum})</Badge>;
    }
    return <Badge variant="success">OK ({stockNum})</Badge>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Text variant="h4">Tienda de Merchandising</Text>
        <Button variant="danger" onClick={handleOpenAdd}>
          + Agregar Producto
        </Button>
      </div>

      <Table responsive className="avantflix-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.idProducto}>
              <td>{product.idProducto}</td>
              <td>{product.nombre}</td>
              <td>
                <Badge variant="info">{product.nombreCategoria}</Badge>
              </td>
              <td>${Number(product.precio).toLocaleString("es-CL")}</td>
              <td>{getStockBadge(product.stock)}</td>
              <td>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-light"
                    onClick={() => handleOpenEdit(product)}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => onDelete(product.idProducto)}
                  >
                    Eliminar
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header
          closeButton
          style={{
            backgroundColor: "var(--color-bg-card)",
            borderColor: "var(--color-border)",
            color: "var(--color-text-light)",
          }}
        >
          <Modal.Title>
            {editingProduct ? "Editar Producto" : "Agregar Producto"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body
          style={{
            backgroundColor: "var(--color-bg-card)",
            color: "var(--color-text-light)",
          }}
        >
          <form onSubmit={handleFormSubmit} className="avantflix-form-dark">
            <Input
              name="nombre"
              label="Nombre"
              placeholder="Ej: Figura Tanjiro"
              value={formData.nombre}
              onChange={handleChange}
              error={errors.nombre}
            />
            <Input
              name="descripcion"
              label="Descripción"
              placeholder="Ej: Figura coleccionable 18cm PVC"
              value={formData.descripcion}
              onChange={handleChange}
              error={errors.descripcion}
            />
            <Input
              name="precio"
              label="Precio (CLP)"
              type="number"
              placeholder="Ej: 29990"
              value={formData.precio}
              onChange={handleChange}
              error={errors.precio}
            />
            <Input
              name="stock"
              label="Stock"
              type="number"
              placeholder="Ej: 15"
              value={formData.stock}
              onChange={handleChange}
              error={errors.stock}
            />
            <Input
              name="nombreCategoria"
              label="Categoría (Nombre)"
              placeholder="Figuras / Mangas / Accesorios"
              value={formData.nombreCategoria}
              onChange={handleChange}
              error={errors.nombreCategoria}
            />
            <Input
              name="idCategoria"
              label="ID Categoría (si el backend requiere ID numérico)"
              type="number"
              placeholder="Ej: 1"
              value={formData.idCategoria}
              onChange={handleChange}
              error={errors.idCategoria}
            />
            <Input
              name="idAnime"
              label="ID Anime asociado (opcional)"
              type="number"
              placeholder="Ej: 1"
              value={formData.idAnime}
              onChange={handleChange}
              error={errors.idAnime}
            />
            <Input
              name="imagenUrl"
              label="URL de imagen"
              placeholder="https://..."
              value={formData.imagenUrl}
              onChange={handleChange}
              error={errors.imagenUrl}
            />
            <Input
              name="descuento"
              label="Descuento % (opcional)"
              type="number"
              placeholder="Ej: 10"
              value={formData.descuento}
              onChange={handleChange}
              error={errors.descuento}
            />
            <Button type="submit" variant="danger" className="w-100 mt-2">
              {editingProduct ? "Guardar cambios" : "Agregar"}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default AdminProductTable;
