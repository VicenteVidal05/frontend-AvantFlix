import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { normalizeCartItems } from "../utils/cartNormalizer";
import { useNavigate } from "react-router-dom";
export function useCart(user, setUser, products) {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();

  const resolveUserCarritoId = useCallback(
    async (currentUser) => {
      if (!currentUser) return null;
      if (currentUser.idCarrito) return currentUser.idCarrito;

      let userId = currentUser.idUsuario ?? currentUser.id;

      if (!userId && currentUser.correo) {
        try {
          const resUsers = await api.get("/usuarios");
          const usersList = Array.isArray(resUsers.data) ? resUsers.data : [];
          const foundUser = usersList.find(
            (u) => u.correo?.toLowerCase() === currentUser.correo.toLowerCase(),
          );
          userId = foundUser?.idUsuario ?? foundUser?.id;
        } catch (e) {
          console.warn("No se pudo resolver idUsuario desde /usuarios:", e);
        }
      }

      if (!userId) return null;

      const resCarritos = await api.get("/carritos");
      const list = Array.isArray(resCarritos.data) ? resCarritos.data : [];
      const existing = list.find((c) => Number(c.idUsuario) === Number(userId));

      let carritoId = existing?.idCarrito;
      if (!carritoId) {
        const created = await api.post("/carritos", { idUsuario: userId });
        carritoId = created.data?.idCarrito;
      }

      if (carritoId) {
        const updatedUser = {
          ...currentUser,
          idUsuario: userId,
          idCarrito: carritoId,
        };
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      return carritoId;
    },
    [setUser],
  );

  const fetchCarrito = useCallback(
    async (idCarrito, catalog = products) => {
      if (!idCarrito) return [];
      const response = await api.get("/carrito-productos");
      const allItems = Array.isArray(response.data) ? response.data : [];
      const userItems = allItems.filter(
        (item) => Number(item.idCarrito) === Number(idCarrito),
      );
      return normalizeCartItems(userItems, catalog);
    },
    [products],
  );

  useEffect(() => {
    if (!user) {
      setCartItems([]);
      return;
    }

    let active = true;

    const syncUserCart = async () => {
      try {
        const carritoId = await resolveUserCarritoId(user);
        if (carritoId && active) {
          const carritoData = await fetchCarrito(carritoId, products);
          if (active) {
            setCartItems(carritoData);
          }
        }
      } catch (error) {
        console.warn("Error cargando carrito del usuario:", error);
      }
    };

    syncUserCart();

    return () => {
      active = false;
    };
  }, [
    user?.idUsuario,
    user?.correo,
    user?.idCarrito,
    products.length,
    resolveUserCarritoId,
    fetchCarrito,
  ]);

  async function addToCart(product) {
    if (!user) {
      navigate("/login");
      return;
    }

    const productId = product.idProducto ?? product.id;
    const basePrice = Number(product.precio ?? product.price ?? 0);
    const discount = Number(product.descuento ?? product.discount ?? 0);
    const precioUnitario =
      discount > 0 ? Math.round(basePrice * (1 - discount / 100)) : basePrice;

    const existing = cartItems.find(
      (item) => Number(item.idProducto ?? item.id) === Number(productId),
    );
    const newQty = existing ? existing.quantity + 1 : 1;

    setCartItems((prevItems) => {
      if (existing) {
        return prevItems.map((item) =>
          Number(item.idProducto) === Number(productId)
            ? { ...item, quantity: newQty, subtotal: precioUnitario * newQty }
            : item,
        );
      }
      return [
        ...prevItems,
        {
          ...product,
          id: productId,
          idProducto: productId,
          precio: precioUnitario,
          quantity: 1,
          subtotal: precioUnitario,
        },
      ];
    });

    try {
      const carritoId = await resolveUserCarritoId(user);
      if (!carritoId) return;

      if (existing) {
        await api.put(
          `/carrito-productos/carrito/${carritoId}/producto/${productId}`,
          {
            idCarrito: carritoId,
            idProducto: productId,
            cantidad: newQty,
          },
        );
      } else {
        await api.post("/carrito-productos", {
          idCarrito: carritoId,
          idProducto: productId,
          cantidad: 1,
        });
      }

      const updatedCart = await fetchCarrito(carritoId, products);
      setCartItems(updatedCart);
    } catch (err) {
      console.error("Error al sincronizar carrito con backend:", err);
    }
  }

  async function clearCart(id) {
    const targetId = typeof id === "number" ? id : user?.idCarrito;
    const itemsSnapshot = [...cartItems];
    setCartItems([]);

    if (targetId && itemsSnapshot.length > 0) {
      try {
        await Promise.all(
          itemsSnapshot.map((item) =>
            api.delete(
              `/carrito-productos/carrito/${targetId}/producto/${item.idProducto}`,
            ),
          ),
        );
      } catch (err) {
        console.error("Error al vaciar carrito en backend:", err);
      }
    }
  }

  async function removeFromCart(id) {
    if (!user) return;

    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => Number(item.idProducto) !== Number(id),
      ),
    );

    try {
      const carritoId = await resolveUserCarritoId(user);
      if (!carritoId) return;
      await api.delete(
        `/carrito-productos/carrito/${carritoId}/producto/${id}`,
      );
    } catch (err) {
      console.error("Error al eliminar ítem del carrito en backend:", err);
    }
  }

  async function updateQuantity(id, quantity) {
    if (!user) return;

    if (quantity < 1) {
      return removeFromCart(id);
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        Number(item.idProducto ?? item.id) === Number(id)
          ? { ...item, quantity, subtotal: Number(item.precio ?? 0) * quantity }
          : item,
      ),
    );

    try {
      const carritoId = await resolveUserCarritoId(user);
      if (!carritoId) return;
      await api.put(
        `/carrito-productos/carrito/${carritoId}/producto/${id}`,
        {
          idCarrito: carritoId,
          idProducto: id,
          cantidad: quantity,
        },
      );
    } catch (err) {
      console.error("Error al actualizar cantidad en backend:", err);
    }
  }

  function resetLocalCart() {
    setCartItems([]);
  }

  const cartCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity ?? item.cantidad ?? 1),
    0,
  );

  return {
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    resetLocalCart,
  };
}