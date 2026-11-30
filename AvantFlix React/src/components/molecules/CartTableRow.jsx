import Button from "../atoms/Button";
import Image from "../atoms/Image";

function CartTableRow({ item, onQuantityChange, onRemove }) {
  const id = item.idProducto ?? item.id;
  const nombre = item.nombre || item.nombreProducto || "Producto sin nombre";
  const imagen =
    item.imagenUrl ||
    "https://via.placeholder.com/60x60/1a1a1a/e50914?text=Anime";
  const unitPrice = Number(item.precio ?? item.precioUnitario ?? 0);
  const quantity = Number(item.quantity ?? item.cantidad ?? 1);
  const subtotal = unitPrice * quantity;

  return (
    <tr>
      <td>
        <Image src={imagen} alt={nombre} className="cart-thumbnail" />
      </td>
      <td>{nombre}</td>
      <td>${unitPrice.toLocaleString("es-CL")}</td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <Button
            variant="outline-light"
            className="btn-sm"
            onClick={() => onQuantityChange(id, quantity - 1)}
            disabled={quantity <= 1}
          >
            -
          </Button>
          <span className="px-1">{quantity}</span>
          <Button
            variant="outline-light"
            className="btn-sm"
            onClick={() => onQuantityChange(id, quantity + 1)}
          >
            +
          </Button>
        </div>
      </td>
      <td className="fw-bold">${subtotal.toLocaleString("es-CL")}</td>
      <td>
        <Button
          variant="outline-danger"
          className="btn-sm"
          onClick={() => onRemove(id)}
        >
          Eliminar
        </Button>
      </td>
    </tr>
  );
}

export default CartTableRow;
