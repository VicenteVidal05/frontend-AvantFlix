import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import KpiCard from "../components/molecules/KpiCard";
import Text from "../components/atoms/Text";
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

function AdminDashboard({
  animes = [],
  products = [],
  users = [],
  orders = [],
}) {
  const totalSales = orders.reduce(
    (sum, o) => sum + Number(o.total ?? o.montoTotal ?? o.precioTotal ?? 0),
    0,
  );

  const recentOrders = [...orders].slice(-5).reverse();

  const recentOrderColumns = [
    {
      key: "id",
      header: "# Pedido",
      render: (o) => `#${o.idPedido ?? o.id}`,
    },
    {
      key: "cliente",
      header: "Cliente",
      render: (o) =>
        o.nombreUsuario ||
        [o.usuario?.nombre, o.usuario?.apellidoP].filter(Boolean).join(" ") ||
        `Usuario #${o.idUsuario ?? "-"}`,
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
      render: (o) =>
        `$${Number(o.total ?? o.montoTotal ?? o.precioTotal ?? 0).toLocaleString("es-CL")}`,
    },
    {
      key: "estado",
      header: "Estado",
      render: (o) => (
        <Badge variant="success">{o.estado || "Completado"}</Badge>
      ),
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <Text variant="h2" className="avantflix-section-title mb-4">
            Panel de Control AvantFlix
          </Text>

          <div className="row g-3 mb-5">
            <div className="col-md-3">
              <KpiCard value={animes.length} label="Total Animes" />
            </div>

            <div className="col-md-3">
              <KpiCard value={products.length} label="Productos en Tienda" />
            </div>

            <div className="col-md-3">
              <KpiCard value={users.length} label="Usuarios Registrados" />
            </div>

            <div className="col-md-3">
              <KpiCard
                value={`$${totalSales.toLocaleString("es-CL")}`}
                label={`Ventas Totales (${orders.length})`}
                colorClass="text-success"
              />
            </div>
          </div>

          <AdminCrudTable
            title="Últimos Pedidos"
            columns={recentOrderColumns}
            data={recentOrders}
            getRowId={(o) => o.idPedido ?? o.id}
            emptyMessage="Aún no se han registrado pedidos."
          />
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
