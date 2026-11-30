import { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/organisms/Navbar";
import Footer from "./components/organisms/Footer";
import ProtectedAdminRoute, {
  ProtectedBloggerRoute,
} from "./routes/ProtectedAdminRoute";
import ProtectedUserRoute from "./routes/ProtectedUserRoute";
import { useCart } from "./hooks/useCart";
import { useCatalogAdmin } from "./hooks/useCatalogAdmin";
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
import AdminOrders from "./pages/AdminOrders";
import AdminRoles from "./pages/AdminRoles";
import AdminRegions from "./pages/AdminRegions";
import AdminCommunes from "./pages/AdminCommunes";
import AdminBlogs from "./pages/AdminBlogs";
import AdminTags from "./pages/AdminTags";
import AdminCategories from "./pages/AdminCategories";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const {
    users,
    orders,
    refreshOrders,
    animes,
    products,
    refreshProducts,
    categories,
    setCategories,
    blogs,
    setBlogs,
    tags,
    setTags,
    roles,
    setRoles,
    regions,
    setRegions,
    setUsers,
    communes,
    setCommunes,
    handleAddAnime,
    handleEditAnime,
    handleDeleteAnime,
    handleAddProduct,
    handleEditProduct,
    handleDeleteProduct,
  } = useCatalogAdmin(user);

  const {
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    resetLocalCart,
  } = useCart(user, setUser, products);

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  function handleLogin(userData) {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    if (userData.token) {
      localStorage.setItem("token", userData.token);
    }
  }

  function handleLogout() {
    setUser(null);
    resetLocalCart();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  return (
    <div className="avantflix-app-layout">
      <Navbar cartCount={cartCount} user={user} onLogout={handleLogout} />

      <main className="avantflix-main-content">
        <Routes>
          {/* Rutas Públicas */}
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
          <Route path="/checkout/success" element={<PaymentSuccess />} />
          <Route path="/checkout/rejected" element={<PaymentRejected />} />
          <Route path="/blog" element={<Blog user={user} />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />
          {/* Rutas Protegidas de Usuario */}
          <Route
            path="/cart"
            element={
              <ProtectedUserRoute user={user}>
                <Cart
                  cartItems={cartItems}
                  onUpdateQuantity={updateQuantity}
                  onQuantityChange={updateQuantity}
                  onRemove={removeFromCart}
                  onClearCart={clearCart}
                />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedUserRoute user={user}>
                <Checkout
                  cartItems={cartItems}
                  products={products}
                  user={user}
                  onClearCart={clearCart}
                  onOrderCreated={async () => {
                    await Promise.all([refreshOrders(), refreshProducts()]);
                  }}
                />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminDashboard
                  animes={animes}
                  products={products}
                  users={users}
                  orders={orders}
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
                  categories={categories}
                  onAdd={handleAddProduct}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminOrders
                  orders={orders}
                  users={users}
                  communes={communes}
                  regions={regions}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminCategories
                  initialCategories={categories}
                  onCategoriesChange={setCategories}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminUsers
                  users={users}
                  onUsersChange={setUsers}
                  initialRoles={roles}
                  initialRegions={regions}
                  initialCommunes={communes}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminRoles initialRoles={roles} onRolesChange={setRoles} />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/regions"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminRegions
                  initialRegions={regions}
                  onRegionsChange={setRegions}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/communes"
            element={
              <ProtectedAdminRoute user={user}>
                <AdminCommunes
                  initialCommunes={communes}
                  initialRegions={regions}
                  onCommunesChange={setCommunes}
                />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/blogs"
            element={
              <ProtectedBloggerRoute user={user}>
                <AdminBlogs
                  user={user}
                  initialBlogs={blogs}
                  initialTags={tags}
                  onBlogsChange={setBlogs}
                />
              </ProtectedBloggerRoute>
            }
          />
          <Route
            path="/admin/tags"
            element={
              <ProtectedBloggerRoute user={user}>
                <AdminTags initialTags={tags} onTagsChange={setTags} />
              </ProtectedBloggerRoute>
            }
          />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
