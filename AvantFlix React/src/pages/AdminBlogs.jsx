import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import AdminSidebar from "../components/organisms/AdminSidebar";
import AdminCrudTable from "../components/organisms/AdminCrudTable";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import Input from "../components/atoms/Input";
import api from "../services/api";

const initialForm = {
  titulo: "",
  descripcion: "",
  idTag: "",
};

function AdminBlogs({
  user,
  initialBlogs = [],
  initialTags = [],
  onBlogsChange,
}) {
  const [blogsList, setBlogsList] = useState(initialBlogs);
  const [tagsList, setTagsList] = useState(initialTags);
  const [loading, setLoading] = useState(initialBlogs.length === 0);
  const [showModal, setShowModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const currentUser =
    user || JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (initialBlogs.length > 0) {
      setBlogsList(initialBlogs);
      setLoading(false);
    }
  }, [initialBlogs]);

  useEffect(() => {
    if (initialTags.length > 0) {
      setTagsList(initialTags);
    }
  }, [initialTags]);

  useEffect(() => {
    if (initialBlogs.length > 0 && initialTags.length > 0) return;

    let active = true;
    const loadData = async () => {
      try {
        if (initialBlogs.length === 0) setLoading(true);
        const [blogsRes, tagsRes] = await Promise.allSettled([
          initialBlogs.length === 0
            ? api.get("/blogs")
            : Promise.resolve({ data: initialBlogs }),
          initialTags.length === 0
            ? api.get("/tags")
            : Promise.resolve({ data: initialTags }),
        ]);

        if (!active) return;
        if (
          blogsRes.status === "fulfilled" &&
          Array.isArray(blogsRes.value.data)
        ) {
          setBlogsList(blogsRes.value.data);
          onBlogsChange?.(blogsRes.value.data);
        }
        if (
          tagsRes.status === "fulfilled" &&
          Array.isArray(tagsRes.value.data)
        ) {
          setTagsList(tagsRes.value.data);
        }
      } catch (err) {
        console.error("Error al cargar blogs:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  function resolveTagName(blog) {
    if (blog.nombreTag) return blog.nombreTag;
    if (typeof blog.tag === "string") return blog.tag;
    if (blog.tag?.tag) return blog.tag.tag;
    const found = tagsList.find((t) => Number(t.idTag) === Number(blog.idTag));
    return found ? found.tag : "-";
  }

  function resolveAuthorName(blog) {
    if (blog.nombreUsuario) return blog.nombreUsuario;
    if (blog.usuario?.nombre) {
      return [blog.usuario.nombre, blog.usuario.apellidoP]
        .filter(Boolean)
        .join(" ");
    }
    return `Usuario #${blog.idUsuario ?? "-"}`;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleOpenCreate() {
    setEditingBlog(null);
    setFormData({
      titulo: "",
      descripcion: "",
      idTag: tagsList.length > 0 ? String(tagsList[0].idTag) : "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(blogObj) {
    setEditingBlog(blogObj);
    const matchedTag = tagsList.find(
      (t) =>
        String(t.tag).toLowerCase() ===
        String(resolveTagName(blogObj)).toLowerCase(),
    );
    const resolvedTagId =
      blogObj.idTag ?? blogObj.tag?.idTag ?? matchedTag?.idTag ?? "";

    setFormData({
      titulo: blogObj.titulo || "",
      descripcion: blogObj.descripcion || "",
      idTag: String(resolvedTagId),
    });
    setErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditingBlog(null);
    setFormData(initialForm);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!formData.titulo.trim()) newErrors.titulo = "El título es obligatorio";
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = "La descripción es obligatoria";
    }
    if (!formData.idTag) newErrors.idTag = "Selecciona un tag";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const selectedTag = tagsList.find(
      (t) => Number(t.idTag) === Number(formData.idTag),
    );
    const userId = Number(
      editingBlog?.idUsuario ?? currentUser?.idUsuario ?? currentUser?.id ?? 1,
    );

    const payload = {
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim(),
      idTag: Number(formData.idTag),
      idUsuario: userId,
    };

    try {
      setSubmitting(true);
      if (editingBlog) {
        const id = editingBlog.idBlog;
        const res = await api.put(`/blogs/${id}`, {
          idBlog: Number(id),
          ...payload,
        });
        const updated = res.data || {
          ...editingBlog,
          idBlog: id,
          ...payload,
          nombreTag: selectedTag?.tag || editingBlog.nombreTag,
        };
        const updatedList = blogsList.map((b) =>
          b.idBlog === id ? updated : b,
        );
        setBlogsList(updatedList);
        onBlogsChange?.(updatedList);
      } else {
        const res = await api.post("/blogs", payload);
        const created = res.data || {
          idBlog: Date.now(),
          ...payload,
          nombreTag: selectedTag?.tag || "",
          nombreUsuario: currentUser?.nombre || currentUser?.name || "Autor",
        };
        const updatedList = [...blogsList, created];
        setBlogsList(updatedList);
        onBlogsChange?.(updatedList);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Error al guardar blog:", err);
      setErrors({
        general:
          err.response?.data?.message ||
          "Error al guardar la publicación. Revisa los datos ingresados.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("¿Seguro que deseas eliminar esta publicación?"))
      return;
    try {
      await api.delete(`/blogs/${id}`);
      const updatedList = blogsList.filter((b) => b.idBlog !== id);
      setBlogsList(updatedList);
      onBlogsChange?.(updatedList);
    } catch (err) {
      console.error("Error al eliminar blog:", err);
      alert("No se pudo eliminar el blog.");
    }
  }

  const columns = [
    { key: "idBlog", header: "#" },
    { key: "titulo", header: "Título", className: "fw-semibold" },
    {
      key: "tag",
      header: "Tag",
      render: (blog) => <Badge variant="danger">{resolveTagName(blog)}</Badge>,
    },
    {
      key: "autor",
      header: "Autor",
      render: (blog) => resolveAuthorName(blog),
    },
    {
      key: "descripcion",
      header: "Descripción",
      className: "text-truncate",
      style: { maxWidth: "260px" },
    },
  ];

  return (
    <div className="d-flex">
      <AdminSidebar user={currentUser} />
      <div className="p-4 flex-grow-1 avantflix-admin-main">
        <div className="container-fluid">
          <AdminCrudTable
            title="Gestión de Blogs"
            createButtonLabel="+ Nuevo Blog"
            onCreate={handleOpenCreate}
            columns={columns}
            data={blogsList}
            getRowId={(blog) => blog.idBlog}
            loading={loading}
            loadingMessage="Cargando publicaciones..."
            emptyMessage="No hay blogs publicados aún."
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />

          <Modal show={showModal} onHide={handleCloseModal} centered size="lg">
            <Modal.Header closeButton className="avantflix-modal-header-dark">
              <Modal.Title>
                {editingBlog ? "Editar Publicación" : "Nueva Publicación"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="avantflix-modal-body-dark">
              <form onSubmit={handleSubmit} className="avantflix-form-dark">
                {errors.general && (
                  <div className="alert alert-danger py-2">
                    {errors.general}
                  </div>
                )}

                <Input
                  name="titulo"
                  label="Título"
                  placeholder="Ej: Top 10 estrenos de la temporada"
                  value={formData.titulo}
                  onChange={handleChange}
                  error={errors.titulo}
                />

                <div className="mb-3">
                  <label className="form-label">Tag</label>
                  <select
                    name="idTag"
                    className={`form-select ${errors.idTag ? "is-invalid" : ""}`}
                    value={formData.idTag}
                    onChange={handleChange}
                  >
                    <option value="">Selecciona un tag...</option>
                    {tagsList.map((t) => (
                      <option key={t.idTag} value={t.idTag}>
                        {t.tag}
                      </option>
                    ))}
                  </select>
                  {errors.idTag && (
                    <div className="invalid-feedback">{errors.idTag}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Contenido / Descripción</label>
                  <textarea
                    name="descripcion"
                    rows="6"
                    className={`form-control ${errors.descripcion ? "is-invalid" : ""}`}
                    placeholder="Escribe el contenido del artículo..."
                    value={formData.descripcion}
                    onChange={handleChange}
                  />
                  {errors.descripcion && (
                    <div className="invalid-feedback">{errors.descripcion}</div>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="danger"
                  className="w-100 avantflix-btn-primary mt-2"
                  disabled={submitting}
                >
                  {submitting
                    ? "Guardando..."
                    : editingBlog
                      ? "Guardar Cambios"
                      : "Publicar Blog"}
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminBlogs;
