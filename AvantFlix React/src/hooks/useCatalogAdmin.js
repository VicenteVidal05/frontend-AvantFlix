import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { getUserRoleName } from "../routes/ProtectedAdminRoute";

export function useCatalogAdmin(user) {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [animes, setAnimes] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [tags, setTags] = useState([]);
  const [roles, setRoles] = useState([]);
  const [regions, setRegions] = useState([]);
  const [communes, setCommunes] = useState([]);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await api.get("/productos");
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.warn("Error actualizando productos:", err);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const res = await api.get("/pedidos");
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.warn("Error actualizando pedidos:", err);
    }
  }, []);

  // 1. Catálogos públicos precargados una sola vez al iniciar la app
  useEffect(() => {
    let active = true;

    const loadPublicData = async () => {
      const [animesRes, productsRes, categoriesRes, blogsRes, tagsRes] =
        await Promise.allSettled([
          api.get("/animes"),
          api.get("/productos"),
          api.get("/categorias"),
          api.get("/blogs"),
          api.get("/tags"),
        ]);

      if (!active) return;

      if (animesRes.status === "fulfilled") {
        setAnimes(
          Array.isArray(animesRes.value.data) ? animesRes.value.data : [],
        );
      }
      if (productsRes.status === "fulfilled") {
        setProducts(
          Array.isArray(productsRes.value.data) ? productsRes.value.data : [],
        );
      }
      if (categoriesRes.status === "fulfilled") {
        setCategories(
          Array.isArray(categoriesRes.value.data)
            ? categoriesRes.value.data
            : [],
        );
      }
      if (blogsRes.status === "fulfilled") {
        setBlogs(
          Array.isArray(blogsRes.value.data) ? blogsRes.value.data : [],
        );
      }
      if (tagsRes.status === "fulfilled") {
        setTags(Array.isArray(tagsRes.value.data) ? tagsRes.value.data : []);
      }
    };

    loadPublicData();

    return () => {
      active = false;
    };
  }, []);

  // 2. Catálogos exclusivos de ADMIN precargados al iniciar sesión
  useEffect(() => {
    if (!user) {
      setUsers([]);
      setOrders([]);
      setRoles([]);
      setRegions([]);
      setCommunes([]);
      return;
    }

    let active = true;

    const loadAdminData = async () => {
      const role = getUserRoleName(user);
      if (!role.includes("ADMIN")) return;

      const [usersRes, ordersRes, rolesRes, regionsRes, communesRes] =
        await Promise.allSettled([
          api.get("/usuarios"),
          api.get("/pedidos"),
          api.get("/roles"),
          api.get("/regiones"),
          api.get("/comunas"),
        ]);

      if (!active) return;

      setUsers(
        usersRes.status === "fulfilled" && Array.isArray(usersRes.value.data)
          ? usersRes.value.data
          : [],
      );
      setOrders(
        ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value.data)
          ? ordersRes.value.data
          : [],
      );
      setRoles(
        rolesRes.status === "fulfilled" && Array.isArray(rolesRes.value.data)
          ? rolesRes.value.data
          : [],
      );
      setRegions(
        regionsRes.status === "fulfilled" &&
          Array.isArray(regionsRes.value.data)
          ? regionsRes.value.data
          : [],
      );
      setCommunes(
        communesRes.status === "fulfilled" &&
          Array.isArray(communesRes.value.data)
          ? communesRes.value.data
          : [],
      );
    };

    loadAdminData();

    return () => {
      active = false;
    };
  }, [user]);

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
    }
  }

  async function handleDeleteAnime(idAnime) {
    try {
      await api.delete(`/animes/${idAnime}`);
      setAnimes((prev) => prev.filter((a) => (a.idAnime ?? a.id) !== idAnime));
    } catch (err) {
      console.error("Error al borrar anime:", err)
    }
  }

  async function handleAddProduct(data) {
    const cleanPayload = {
      nombre: data.nombre?.trim(),
      precio: Number(data.precio),
      descuento: Number(data.descuento ?? 0),
      stock: Number(data.stock),
      idCategoria: Number(data.idCategoria),
      imagenUrl:
        data.imagenUrl?.trim() ||
        "https://via.placeholder.com/300x300/1a1a1a/e50914?text=AvantFlix",
      descripcion: data.descripcion?.trim() || "Sin descripción",
    };

    try {
      const response = await api.post("/productos", cleanPayload);
      const savedProduct = response.data || {
        ...cleanPayload,
        idProducto: Date.now(),
      };
      setProducts((prev) => [...prev, savedProduct]);
    } catch (err) {
      console.error(
        "Detalle error backend al agregar producto:",
        err.response?.data || err,
      );
    }
  }

  async function handleEditProduct(updatedProduct) {
    const id = updatedProduct.idProducto ?? updatedProduct.id;
    const cleanPayload = {
      idProducto: Number(id),
      nombre: updatedProduct.nombre?.trim(),
      precio: Number(updatedProduct.precio),
      descuento: Number(updatedProduct.descuento ?? 0),
      stock: Number(updatedProduct.stock),
      idCategoria: Number(updatedProduct.idCategoria),
      imagenUrl:
        updatedProduct.imagenUrl?.trim() ||
        "https://via.placeholder.com/300x300/1a1a1a/e50914?text=AvantFlix",
      descripcion: updatedProduct.descripcion?.trim() || "Sin descripción",
    };

    try {
      const response = await api.put(`/productos/${id}`, cleanPayload);
      const saved = response.data || cleanPayload;
      setProducts((prev) =>
        prev.map((p) => ((p.idProducto ?? p.id) === id ? saved : p)),
      );
    } catch (err) {
      console.error(
        "Detalle error backend al editar producto:",
        err.response?.data || err,
      );
    }
  }

  async function handleDeleteProduct(idProducto) {
    try {
      await api.delete(`/productos/${idProducto}`);
      setProducts((prev) => prev.filter((p) => p.idProducto !== idProducto));
    } catch (err) {
      console.error("Error al borrar producto:", err);
    }
  }

  return {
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
    communes,
    setCommunes,
    handleAddAnime,
    handleEditAnime,
    handleDeleteAnime,
    handleAddProduct,
    handleEditProduct,
    handleDeleteProduct,
    setUsers
  };
}