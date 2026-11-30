import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Text from "../components/atoms/Text";
import Input from "../components/atoms/Input";
import Button from "../components/atoms/Button";
import api from "../services/api";

function Checkout({
  cartItems = [],
  products = [],
  user,
  onClearCart,
  onOrderCreated,
}) {
  const navigate = useNavigate();

  const firstName = user?.name || user?.nombre || "";

  const lastNames = [user?.apellidoP, user?.apellidoM]
    .filter((part) => part && part !== firstName)
    .join(" ");

  const fullUserName =
    [firstName, lastNames].filter(Boolean).join(" ").trim() || "Cliente";

  const [cardData, setCardData] = useState({
    titular: fullUserName !== "Cliente" ? fullUserName : "",
    numeroTarjeta: "",
    expiracion: "",
    cvv: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);

  const total = cartItems.reduce((acc, item) => {
    const precioUnitario = Number(
      item.precio ?? item.precioUnitario ?? item.price ?? 0,
    );
    const qty = Number(item.quantity ?? item.cantidad ?? 1);
    return acc + precioUnitario * qty;
  }, 0);

  function handleCardChange(e) {
    const { name, value } = e.target;

    if (name === "numeroTarjeta") {
      const digits = value.replace(/\D/g, "").slice(0, 16);
      const formatted = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
      setCardData((prev) => ({ ...prev, numeroTarjeta: formatted }));
      return;
    }

    if (name === "expiracion") {
      const digits = value.replace(/\D/g, "").slice(0, 4);
      const formatted =
        digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      setCardData((prev) => ({ ...prev, expiracion: formatted }));
      return;
    }

    if (name === "cvv") {
      const digits = value.replace(/\D/g, "").slice(0, 4);
      setCardData((prev) => ({ ...prev, cvv: digits }));
      return;
    }

    setCardData((prev) => ({ ...prev, [name]: value }));
  }

  async function resolveCurrentUser() {
    if (!user) return null;
    const directId = user.idUsuario ?? user.id;

    try {
      if (directId) {
        const res = await api.get(`/usuarios/${directId}`);
        if (res.data) return res.data;
      }
      if (user.correo) {
        const res = await api.get("/usuarios");
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find(
          (u) => u.correo?.toLowerCase() === user.correo.toLowerCase(),
        );
        if (found) return found;
      }
    } catch {
      // Si /usuarios requiere rol admin, usamos el objeto user en sesión
    }

    return user;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    const cleanCardDigits = cardData.numeroTarjeta.replace(/\s/g, "");
    if (!cardData.titular.trim()) {
      newErrors.titular = "El nombre del titular es obligatorio";
    }
    if (cleanCardDigits.length < 13 || cleanCardDigits.length > 16) {
      newErrors.numeroTarjeta =
        "Ingresa un número de tarjeta válido (13 a 16 dígitos)";
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardData.expiracion)) {
      newErrors.expiracion = "Formato inválido (MM/AA)";
    }
    if (cardData.cvv.length < 3) {
      newErrors.cvv = "Ingresa un CVV válido (3 o 4 dígitos)";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!user) {
      setErrors({
        general: "Debes iniciar sesión para registrar un pedido.",
      });
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const resolvedUser = await resolveCurrentUser();
      const idUsuario = Number(
        resolvedUser?.idUsuario ??
          resolvedUser?.id ??
          user.idUsuario ??
          user.id,
      );

      if (!idUsuario) {
        setErrors({
          general: "No se pudo identificar tu usuario en el servidor.",
        });
        setSubmitting(false);
        return;
      }

      // Contrato exacto esperado por Swagger POST /pedidos
      const pedidoPayload = {
        idUsuario,
        detalles: cartItems.map((item) => ({
          idProducto: Number(item.idProducto ?? item.id),
          cantidad: Number(item.quantity ?? item.cantidad ?? 1),
        })),
      };

      const orderRes = await api.post("/pedidos", pedidoPayload);
      const savedOrder = orderRes.data;
      const idPedido = savedOrder?.idPedido ?? savedOrder?.id;

      // Si el backend crea el pedido vacío sin insertar los detalles anidados, se envían a /detalles-pedido
      if (
        idPedido &&
        (!Array.isArray(savedOrder?.detalles) ||
          savedOrder.detalles.length === 0)
      ) {
        await Promise.allSettled(
          pedidoPayload.detalles.map((det) =>
            api.post("/detalles-pedido", {
              idPedido: Number(idPedido),
              idProducto: det.idProducto,
              cantidad: det.cantidad,
            }),
          ),
        );
      }

      // Guardamos respaldo de la dirección de envío del usuario asociada al pedido
      if (idPedido && resolvedUser) {
        const direccionCompleta = [
          resolvedUser.direccion,
          resolvedUser.nombreComuna ||
            resolvedUser.comuna?.comuna ||
            resolvedUser.comuna?.nombre ||
            (typeof resolvedUser.comuna === "string"
              ? resolvedUser.comuna
              : ""),
          resolvedUser.nombreRegion ||
            resolvedUser.region?.region ||
            resolvedUser.region?.nombre ||
            (typeof resolvedUser.region === "string"
              ? resolvedUser.region
              : ""),
        ]
          .filter(Boolean)
          .join(", ");

        if (direccionCompleta) {
          try {
            const savedAddresses = JSON.parse(
              localStorage.getItem("avantflix_order_addresses") || "{}",
            );
            savedAddresses[String(idPedido)] = direccionCompleta;
            localStorage.setItem(
              "avantflix_order_addresses",
              JSON.stringify(savedAddresses),
            );
          } catch {
            // Ignorar error de almacenamiento
          }
        }
      }

      await Promise.allSettled(
        cartItems.map(async (item) => {
          const idProducto = Number(item.idProducto ?? item.id);
          const cantidadComprada = Number(item.quantity ?? item.cantidad ?? 1);

          const fullProduct =
            products.find((p) => Number(p.idProducto ?? p.id) === idProducto) ||
            (await api.get(`/productos/${idProducto}`).then((r) => r.data));

          if (fullProduct && fullProduct.stock !== undefined) {
            const nuevoStock = Math.max(
              0,
              Number(fullProduct.stock) - cantidadComprada,
            );
            await api.put(`/productos/${idProducto}`, {
              ...fullProduct,
              stock: nuevoStock,
            });
          }
        }),
      );

      await onClearCart();
      await onOrderCreated?.();
      setCreatedOrderId(idPedido ?? "Registrado");
    } catch (err) {
      console.error(
        "Error al registrar pedido en backend:",
        err.response?.data || err,
      );
      setErrors({
        general:
          err.response?.data?.message ||
          "No se pudo procesar el pago en el servidor. Intenta nuevamente.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (createdOrderId) {
    return (
      <div className="container py-5 text-center">
        <Text variant="h2" className="text-success mb-3">
          ¡Compra realizada con éxito!
        </Text>
        <Text variant="p" className="mb-2 fw-bold">
          Número de pedido: #{createdOrderId}
        </Text>
        <Text variant="p" className="text-muted mb-4">
          Gracias por tu pedido, {fullUserName}.
          {user?.correo ? ` Te enviaremos el detalle a ${user.correo}.` : ""}
        </Text>
        <Button
          variant="danger"
          className="avantflix-btn-primary"
          onClick={() => navigate("/")}
        >
          Volver al inicio
        </Button>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <Text variant="h3" className="text-muted mb-3">
          No hay productos en tu carrito
        </Text>
        <Button
          variant="danger"
          className="avantflix-btn-primary"
          onClick={() => navigate("/categories")}
        >
          Explorar catálogo
        </Button>
      </div>
    );
  }

  const comunaLabel =
    typeof user?.comuna === "string"
      ? user.comuna
      : user?.comuna?.comuna || user?.comuna?.nombre || "";

  return (
    <div className="container py-5">
      <Text variant="h2" className="avantflix-section-title mb-4">
        Finalizar Compra
      </Text>

      <div className="row g-4">
        <div className="col-lg-7">
          <form
            onSubmit={handleSubmit}
            className="p-4 avantflix-panel-dark avantflix-form-dark"
          >
            <div className="mb-4 pb-3 border-bottom border-secondary">
              <Text variant="h5" className="mb-2">
                Datos del comprador y entrega
              </Text>
              <div className="small text-muted">
                <div>
                  <strong className="text-light">Cliente:</strong>{" "}
                  {fullUserName}
                </div>
                {user?.correo && (
                  <div>
                    <strong className="text-light">Correo:</strong>{" "}
                    {user.correo}
                  </div>
                )}
                {user?.direccion && (
                  <div>
                    <strong className="text-light">Dirección:</strong>{" "}
                    {user.direccion}
                    {comunaLabel ? `, ${comunaLabel}` : ""}
                  </div>
                )}
              </div>
            </div>

            <Text variant="h4" className="mb-3">
              Pago con Tarjeta
            </Text>

            {errors.general && (
              <div className="alert alert-danger py-2">{errors.general}</div>
            )}

            <Input
              name="titular"
              label="Nombre del titular"
              placeholder="Como aparece en la tarjeta"
              value={cardData.titular}
              onChange={handleCardChange}
              error={errors.titular}
            />

            <Input
              name="numeroTarjeta"
              label="Número de tarjeta"
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              value={cardData.numeroTarjeta}
              onChange={handleCardChange}
              error={errors.numeroTarjeta}
            />

            <div className="row g-3">
              <div className="col-md-6">
                <Input
                  name="expiracion"
                  label="Fecha de expiración"
                  placeholder="MM/AA"
                  inputMode="numeric"
                  value={cardData.expiracion}
                  onChange={handleCardChange}
                  error={errors.expiracion}
                />
              </div>
              <div className="col-md-6">
                <Input
                  name="cvv"
                  type="password"
                  label="Código de seguridad (CVV)"
                  placeholder="123"
                  inputMode="numeric"
                  value={cardData.cvv}
                  onChange={handleCardChange}
                  error={errors.cvv}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="danger"
              className="w-100 avantflix-btn-primary mt-2"
              disabled={submitting}
            >
              {submitting
                ? "Procesando pago..."
                : `Pagar $${Math.round(total).toLocaleString("es-CL")}`}
            </Button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="p-4 avantflix-panel-dark">
            <Text variant="h4" className="mb-3">
              Resumen del pedido
            </Text>
            <ul className="list-group list-group-flush mb-3">
              {cartItems.map((item) => {
                const id = item.idProducto ?? item.id;
                const nombre = item.nombre || item.nombreProducto || item.name;
                const precioUnitario = Number(
                  item.precio ?? item.precioUnitario ?? item.price ?? 0,
                );
                const qty = Number(item.quantity ?? item.cantidad ?? 1);
                return (
                  <li
                    key={id}
                    className="list-group-item d-flex justify-content-between align-items-center px-0 avantflix-summary-item"
                  >
                    <span>
                      {nombre} <small className="text-muted">x{qty}</small>
                    </span>
                    <span>
                      ${(precioUnitario * qty).toLocaleString("es-CL")}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="d-flex justify-content-between align-items-center pt-3 avantflix-summary-footer">
              <Text variant="h5" className="mb-0">
                Total
              </Text>
              <Text variant="h5" className="mb-0 avantflix-text-accent">
                ${Math.round(total).toLocaleString("es-CL")}
              </Text>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
