export function normalizeCartItems(data, catalog = []) {
  const rawList = Array.isArray(data)
    ? data
    : data?.items || data?.detalles || data?.productos || [];

  return rawList.map((item) => {
    const prod = item.producto || item;
    const id = prod.idProducto ?? prod.id ?? item.idProducto;
    const catalogProd = catalog.find(
      (p) => Number(p.idProducto ?? p.id) === Number(id),
    );

    const precio = Number(
      item.precioUnitario ?? prod.precio ?? catalogProd?.precio ?? 0,
    );
    const quantity = Number(item.cantidad ?? item.quantity ?? 1);

    return {
      ...catalogProd,
      ...prod,
      id,
      idProducto: id,
      idCarrito: item.idCarrito,
      nombre:
        item.nombreProducto ||
        prod.nombre ||
        "Producto",
      precio,
      imagenUrl:
        prod.imagenUrl ||
        catalogProd?.imagenUrl ||
        "https://placehold.co/80x80/1a1a1a/ffffff?text=Producto",
      quantity,
      subtotal: Number(item.subtotal ?? precio * quantity),
    };
  });
}