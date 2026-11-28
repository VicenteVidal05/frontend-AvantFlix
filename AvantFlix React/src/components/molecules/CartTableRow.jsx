import Image from "../atoms/Image";
import Text from "../atoms/Text";
import Button from "../atoms/Button";

function CartTableRow({ item, onRemove, onQuantityChange }) {
  const id = item.idProducto ?? item.id;
  const nombre = item.nombre || item.name || "Producto sin nombre";
  const imagen =
    item.imagenUrl ||
    item.image ||
    "https://placehold.co/80x80/1a1a1a/ffffff?text=Producto";

  const basePrice = Number(item.precio ?? item.price ?? 0);
  const discount = Number(item.descuento ?? item.discount ?? 0);
  const unitPrice =
    discount > 0 ? Math.round(basePrice * (1 - discount / 100)) : basePrice;

  const quantity = Number(item.quantity ?? item.cantidad ?? 1);
  const subtotal = unitPrice * quantity;

  const formattedPrice = unitPrice.toLocaleString("es-CL");
  const formattedSubtotal = subtotal.toLocaleString("es-CL");

  function handleIncrease() {
    onQuantityChange(id, quantity + 1);
  }

  function handleDecrease() {
    if (quantity > 1) {
      onQuantityChange(id, quantity - 1);
    }
  }

  function handleRemove() {
    onRemove(id);
  }

  return (
    <tr>
      <td>
        <Image src={imagen} alt={nombre} className="cart-thumbnail" />
      </td>
      <td>
        <Text variant="span">{nombre}</Text>
      </td>
      <td>
        <Text variant="span">${formattedPrice}</Text>
      </td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <Button variant="outline-light" onClick={handleDecrease}>
            −
          </Button>
          <Text variant="span">{quantity}</Text>
          <Button variant="outline-light" onClick={handleIncrease}>
            +
          </Button>
        </div>
      </td>
      <td>
        <Text variant="span" className="fw-bold">
          ${formattedSubtotal}
        </Text>
      </td>
      <td>
        <Button variant="danger" onClick={handleRemove}>
          Eliminar
        </Button>
      </td>
    </tr>
  );
}

export default CartTableRow;
