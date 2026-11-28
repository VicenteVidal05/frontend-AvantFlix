import { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/organisms/Navbar";
import Footer from "./components/organisms/Footer";
import Home from "./pages/Home";
import Categories from "./pages/Categories";
import AnimeDetail from "./pages/AnimeDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentRejected from "./pages/PaymentRejected";
import Offers from "./pages/Offers";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import Contact from "./pages/Contact";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnime from "./pages/AdminAnime";
import AdminStore from "./pages/AdminStore";
import AdminUsers from "./pages/AdminUsers";
import api from "./services/api";

function ProtectedAdminRoute({ user, children }) {
  const isAdmin =
    user &&
    (user.role || user.rol) &&
    (user.role || user.rol).toUpperCase().includes("ADMIN");

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [animes, setAnimes] = useState([]);
  const [products, setProducts] = useState([]);

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  const normalizeCartItems = (data) => {
    const rawList = Array.isArray(data)
      ? data
      : data?.items || data?.detalles || data?.productos || [];

    return rawList.map((item) => {
      const prod = item.producto || item;
      const id = prod.idProducto ?? prod.id ?? item.idProducto;
      return {
        ...prod,
        id,
        idProducto: id,
        idDetalle: item.idDetalle ?? item.idDetalleCarrito ?? item.id,
        quantity: item.cantidad ?? item.quantity ?? 1,
      };
    });
  };

  const fetchCarrito = async (idCarrito) => {
    const endpoint = idCarrito ? `/carrito/${idCarrito}` : "/carrito";
    const responseCarrito = await api.get(endpoint);
    return normalizeCartItems(responseCarrito.data);
  };

  const fetchUsers = async () => {
    const responseUsers = await api.get("/usuarios");
    return responseUsers.data;
  };

  const fetchAnime = async () => {
    const responseAnime = await api.get("/animes");
    return responseAnime.data;
  };

  const fetchProducto = async () => {
    const responseProductos = await api.get("/productos");
    return responseProductos.data;
  };

  useEffect(() => {
    let active = true;

    const loadPublicData = async () => {
      const [animesRes, productsRes] = await Promise.allSettled([
        fetchAnime(),
        fetchProducto(),
      ]);

      if (!active) return;

      if (animesRes.status === "fulfilled") {
        setAnimes(Array.isArray(animesRes.value) ? animesRes.value : []);
      } else {
        console.error("Error cargando animes:", animesRes.reason);
      }

      if (productsRes.status === "fulfilled") {
        setProducts(Array.isArray(productsRes.value) ? productsRes.value : []);
      } else {
        console.error("Error cargando productos:", productsRes.reason);
      }
    };

    loadPublicData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user || !localStorage.getItem("token")) {
      setUsers([]);
      return;
    }

    let active = true;

    const loadPrivateData = async () => {
      try {
        const userRole = user.role || user.rol;
        if (userRole && userRole.toUpperCase().includes("ADMIN")) {
          const usersData = await fetchUsers();
          if (active) {
            setUsers(Array.isArray(usersData) ? usersData : []);
          }
        }

        if (user.idCarrito) {
          const carritoData = await fetchCarrito(user.idCarrito);
          if (active) {
            setCartItems(carritoData);
          }
        }
      } catch (error) {
        console.warn("Error cargando datos protegidos:", error);
      }
    };

    loadPrivateData();

    return () => {
      active = false;
    };
  }, [user]);

  async function addToCart(product) {
    const productId = product.idProducto ?? product.id;

    setCartItems((prevItems) => {
      const existing = prevItems.find(
        (item) => (item.idProducto ?? item.id) === productId,
      );
      if (existing) {
        return prevItems.map((item) =>
          (item.idProducto ?? item.id) === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prevItems,
        { ...product, id: productId, idProducto: productId, quantity: 1 },
      ];
    });

    if (user?.idCarrito && localStorage.getItem("token")) {
      try {
        await api.post(`/carrito/${user.idCarrito}/agregar`, {
          idProducto: productId,
          cantidad: 1,
        });
        const updatedCart = await fetchCarrito(user.idCarrito);
        setCartItems(updatedCart);
      } catch (err) {
        console.error("Error al sincronizar carrito con backend:", err);
      }
    }
  }

  async function clearCart(id) {
    try {
      const targetId = id || user?.idCarrito;
      if (targetId && localStorage.getItem("token")) {
        await api.delete(`/carrito/${targetId}`);
        const updatedCart = await fetchCarrito(targetId);
        setCartItems(updatedCart);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error("Error al borrar del carrito:", err);
      setCartItems([]);
    }
  }

  async function removeFromCart(id) {
    const targetItem = cartItems.find(
      (item) => (item.idProducto ?? item.id) === id,
    );

    setCartItems((prevItems) =>
      prevItems.filter((item) => (item.idProducto ?? item.id) !== id),
    );

    if (user?.idCarrito && localStorage.getItem("token")) {
      try {
        const deleteId = targetItem?.idDetalle ?? id;
        await api.delete(`/carrito/${user.idCarrito}/producto/${deleteId}`);
      } catch (err) {
        console.error("Error al eliminar ítem del carrito en backend:", err);
      }
    }
  }

  async function updateQuantity(id, quantity) {
    if (quantity < 1) {
      return removeFromCart(id);
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        (item.idProducto ?? item.id) === id ? { ...item, quantity } : item,
      ),
    );

    if (user?.idCarrito && localStorage.getItem("token")) {
      try {
        await api.put(`/carrito/${user.idCarrito}/actualizar`, {
          idProducto: id,
          cantidad: quantity,
        });
      } catch (err) {
        console.error("Error al actualizar cantidad en backend:", err);
      }
    }
  }

  function handleLogin(userData) {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    if (userData.token) {
      localStorage.setItem("token", userData.token);
    }
  }

  function handleLogout() {
    setUser(null);
    setUsers([]);
    setCartItems([]);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  async function handleAddAnime(data) {
    try {
      const response = await api.post("/animes", data);
      const savedAnime = response.data || { ...data, idAnime: Date.now() };
      setAnimes((prev) => [...prev, savedAnime]);
    } catch (err) {
      console.error(
        "Detalle error backend al agregar anime:",
        err.response?.data || err,
      );
      alert(
        `Error ${err.response?.status}: ${JSON.stringify(err.response?.data)}`,
      );
    }
  }

  async function handleEditAnime(updatedAnime) {
    try {
      const id = updatedAnime.idAnime ?? updatedAnime.id;
      const response = await api.put(`/animes/${id}`, updatedAnime);
      const saved = response.data || updatedAnime;
      setAnimes((prev) =>
        prev.map((a) => ((a.idAnime ?? a.id) === id ? saved : a)),
      );
    } catch (err) {
      console.error("Error al editar anime:", err);
      alert("No se pudo actualizar el anime.");
    }
  }

  async function handleDeleteAnime(idAnime) {
    try {
      await api.delete(`/animes/${idAnime}`);
      setAnimes((prev) => prev.filter((a) => (a.idAnime ?? a.id) !== idAnime));
    } catch (err) {
      console.error("Error al borrar anime:", err);
      alert(
        "No se pudo eliminar el anime. Verifica si tiene episodios o productos asociados en la base de datos.",
      );
    }
  }

  async function handleAddProduct(data) {
    try {
      const response = await api.post("/productos", data);
      const savedProduct = response.data || { ...data, idProducto: Date.now() };
      setProducts((prev) => [...prev, savedProduct]);
    } catch (err) {
      console.error("Error al agregar producto:", err);
      alert(
        "No se pudo agregar el producto. Revisa los campos requeridos en Swagger.",
      );
    }
  }

  async function handleEditProduct(updatedProduct) {
    try {
      const id = updatedProduct.idProducto;
      const response = await api.put(`/productos/${id}`, updatedProduct);
      const saved = response.data || updatedProduct;
      setProducts((prev) => prev.map((p) => (p.idProducto === id ? saved : p)));
    } catch (err) {
      console.error("Error al editar producto:", err);
      alert("No se pudo actualizar el producto.");
    }
  }

  async function handleDeleteProduct(idProducto) {
    try {
      await api.delete(`/productos/${idProducto}`);
      setProducts((prev) => prev.filter((p) => p.idProducto !== idProducto));
    } catch (err) {
      console.error("Error al borrar producto:", err);
      alert(
        "El servidor devolvió error 500: este producto probablemente está vinculado a un carrito o pedido en la base de datos.",
      );
    }
  }

  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Navbar
        cartCount={cartItems.length}
        user={user}
        onLogout={handleLogout}
      />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                animes={animes}
                products={products}
                onAddToCart={addToCart}
              />
            }
          />
          <Route path="/categories" element={<Categories animes={animes} />} />
          <Route
            path="/anime/:id"
            element={
              <AnimeDetail
                animes={animes}
                products={products}
                onAddToCart={addToCart}
              />
            }
          />
          <Route
            path="/offers"
            element={<Offers products={products} onAddToCart={addToCart} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                onRemove={removeFromCart}
                onQuantityChange={updateQuantity}
                onClearCart={clearCart}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                cartItems={cartItems}
                user={user}
                onClearCart={clearCart}
              />
            }
          />
          <Route path="/checkout/success" element={<PaymentSuccess />} />
          <Route path="/checkout/rejected" element={<PaymentRejected />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminDashboard
                  animes={animes}
                  products={products}
                  users={users}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/anime"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminAnime
                  animes={animes}
                  onAdd={handleAddAnime}
                  onEdit={handleEditAnime}
                  onDelete={handleDeleteAnime}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/store"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminStore
                  products={products}
                  onAdd={handleAddProduct}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminUsers users={users} />
              </ProtectedAdminRoute>
            }
          />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
