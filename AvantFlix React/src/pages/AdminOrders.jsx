import { useState } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";

function formatChileDate(rawDate) {
  if (!rawDate) return "-";

  const normalized =
    typeof rawDate === "string" &&
    rawDate.includes("T") &&
    !rawDate.endsWith("Z") &&
    !/[+-]\d{2}:\d{2}$/.test(rawDate)
      ? `${rawDate}Z`
      : rawDate;

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return String(rawDate);

  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function formatCLP(value) {
  const num = Number(value);
  return Number.isFinite(num) ? `$${num.toLocaleString("es-CL")}` : "$0";
}

function resolveOrderItems(order) {
  if (!order) return [];
  const rawList =
    order.detalles ||
    order.detallePedidos ||
    order.detallePedido ||
    order.items ||
    order.productos ||
    [];
  return Array.isArray(rawList) ? rawList : [];
}

function resolveItemLineTotal(item) {
  const directTotal =
    item.subtotal ?? item.subTotal ?? item.total ?? item.monto;
  if (
    directTotal !== undefined &&
    directTotal !== null &&
    Number.isFinite(Number(directTotal))
  ) {
    return Number(directTotal);
  }

  const unitPrice = Number(
    item.precioUnitario ??
      item.precio ??
      item.valorUnitario ??
      item.producto?.precio ??
      0,
  );
  const qty = Number(item.cantidad ?? item.quantity ?? 1);
  return unitPrice * qty;
}

function AdminOrders({ orders = [], users = [], communes = [], regions = [] }) {
  const [selectedOrder, setSelectedOrder] = useState(null);

  const getOrderId = (o) => o.idPedido ?? o.id;

  function findOrderUser(order) {
    if (!order) return null;
    if (order.usuario && typeof order.usuario === "object")
      return order.usuario;
    const uid = Number(order.idUsuario);
    if (!uid) return null;
    return users.find((u) => Number(u.idUsuario ?? u.id) === uid) || null;
  }

  function resolveUserName(order) {
    if (order.nombreUsuario) return order.nombreUsuario;
    const u = findOrderUser(order);
    if (u) {
      const full = [u.nombre || u.name, u.apellidoP, u.apellidoM]
        .filter(Boolean)
        .join(" ");
      if (full) return full;
    }
    return `Usuario #${order.idUsuario ?? "-"}`;
  }

  function resolveUserAddress(order) {
    if (!order) return "No especificada";
    const u = findOrderUser(order);

    const street =
      order.direccionEnvio || order.direccion || u?.direccion || u?.calle || "";

    const communeId = Number(
      order.idComuna ?? u?.idComuna ?? u?.comuna?.idComuna ?? u?.comuna?.id,
    );
    const matchedCommune = communes.find(
      (c) => Number(c.idComuna ?? c.id) === communeId,
    );
    const communeName =
      order.nombreComuna ||
      u?.nombreComuna ||
      u?.comuna?.comuna ||
      u?.comuna?.nombre ||
      (typeof u?.comuna === "string" ? u.comuna : "") ||
      matchedCommune?.comuna ||
      matchedCommune?.nombre ||
      "";

    const regionId = Number(
      order.idRegion ??
        u?.idRegion ??
        u?.region?.idRegion ??
        u?.region?.id ??
        matchedCommune?.idRegion,
    );
    const matchedRegion = regions.find(
      (r) => Number(r.idRegion ?? r.id) === regionId,
    );
    const regionName =
      order.nombreRegion ||
      u?.nombreRegion ||
      u?.region?.region ||
      u?.region?.nombre ||
      (typeof u?.region === "string" ? u.region : "") ||
      matchedRegion?.region ||
      matchedRegion?.nombre ||
      "";

    const fullAddress = [street, communeName, regionName]
      .filter(Boolean)
      .join(", ");

    return fullAddress || "Sin dirección registrada en el perfil";
  }

  const columns = [
    { key: "id", header: "# Pedido", render: (o) => `#${getOrderId(o)}` },
    {
      key: "cliente",
      header: "Cliente",
      render: (o) => resolveUserName(o),
    },
    {
      key: "fecha",
      header: "Fecha",
      render: (o) => formatChileDate(o.fechaPedido || o.fecha),
    },
    {
      key: "total",
      header: "Total",
      className: "fw-bold",
      render: (o) => formatCLP(o.total ?? o.montoTotal ?? o.precioTotal ?? 0),
    },
    {
      key: "estado",
      header: "Estado",
      render: (o) => (
        <Badge variant="success">{o.estado || "Completado"}</Badge>
      ),
    },
  ];

  const selectedItems = resolveOrderItems(selectedOrder);

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Pedidos"
            columns={columns}
            data={orders}
            getRowId={getOrderId}
            emptyMessage="No hay pedidos registrados."
            renderCustomActions={(order) => (
              <Button
                variant="outline-light"
                onClick={() => setSelectedOrder(order)}
              >
                Ver Detalle
              </Button>
            )}
          />

          <Modal
            show={Boolean(selectedOrder)}
            onHide={() => setSelectedOrder(null)}
            centered
          >
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                Detalle Pedido #{selectedOrder && getOrderId(selectedOrder)}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              {selectedOrder && (
                <div>
                  <p>
                    <strong>Cliente:</strong> {resolveUserName(selectedOrder)}
                  </p>
                  <p>
                    <strong>Fecha:</strong>{" "}
                    {formatChileDate(
                      selectedOrder.fechaPedido || selectedOrder.fecha,
                    )}
                  </p>
                  <p>
                    <strong>Dirección de envío:</strong>{" "}
                    {resolveUserAddress(selectedOrder)}
                  </p>
                  <p>
                    <strong>Total:</strong>{" "}
                    {formatCLP(
                      selectedOrder.total ??
                        selectedOrder.montoTotal ??
                        selectedOrder.precioTotal ??
                        0,
                    )}
                  </p>

                  {selectedItems.length > 0 && (
                    <ul className="list-group list-group-flush mt-3">
                      {selectedItems.map((d, idx) => (
                        <li
                          key={d.idDetalle ?? idx}
                          className="list-group-item bg-dark text-white border-secondary d-flex justify-content-between"
                        >
                          <span>
                            {d.nombreProducto ||
                              d.nombre ||
                              d.producto?.nombre ||
                              `Producto #${d.idProducto ?? idx + 1}`}{" "}
                            x{Number(d.cantidad ?? d.quantity ?? 1)}
                          </span>
                          <span>{formatCLP(resolveItemLineTotal(d))}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;
