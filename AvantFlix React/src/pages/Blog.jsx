import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import BlogCard from "../components/organisms/BlogCard";
import Button from "../components/atoms/Button";
import Text from "../components/atoms/Text";
import Input from "../components/atoms/Input";
import api from "../services/api";

const initialForm = {
  titulo: "",
  descripcion: "",
  idTag: "",
};

function Blog({ user }) {
  const [blogPosts, setBlogPosts] = useState([]);
  const [tagsList, setTagsList] = useState([]);
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [blogsRes, tagsRes] = await Promise.allSettled([
          api.get("/blogs"),
          api.get("/tags"),
        ]);

        if (!active) return;

        if (blogsRes.status === "fulfilled") {
          setBlogPosts(
            Array.isArray(blogsRes.value.data) ? blogsRes.value.data : [],
          );
        } else {
          setError("No se pudieron cargar las publicaciones en este momento.");
        }

        if (
          tagsRes.status === "fulfilled" &&
          Array.isArray(tagsRes.value.data)
        ) {
          setTagsList(tagsRes.value.data);
        }
      } catch (err) {
        console.error("Error cargando blogs:", err);
        if (active) {
          setError("No se pudieron cargar las publicaciones en este momento.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  async function resolveAuthorId(currentUser) {
    if (!currentUser) return null;
    if (currentUser.idUsuario) {
      return Number(currentUser.idUsuario);
    }

    if (currentUser.correo) {
      try {
        const res = await api.get("/usuarios");
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find(
          (u) => u.correo?.toLowerCase() === currentUser.correo.toLowerCase(),
        );
        return found ? Number(found.idUsuario) : null;
      } catch (err) {
        console.warn("No se pudo resolver idUsuario:", err);
      }
    }
    return null;
  }

  function handleOpenModal() {
    setFormData({
      ...initialForm,
      idTag:
        tagsList.length > 0 ? String(tagsList[0].idTag ?? tagsList[0].id) : "",
    });
    setFormErrors({});
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setFormData(initialForm);
    setFormErrors({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handlePublishBlog(e) {
    e.preventDefault();

    const newErrors = {};
    if (!formData.titulo.trim()) {
      newErrors.titulo = "El título es obligatorio";
    }
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = "La descripción es obligatoria";
    }
    if (!formData.idTag) {
      newErrors.idTag = "Selecciona una etiqueta (Tag)";
    }

    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      return;
    }

    try {
      setSubmitting(true);
      const authorId = await resolveAuthorId(user);

      if (!authorId) {
        setFormErrors({
          general:
            "No se pudo identificar tu ID de usuario. Vuelve a iniciar sesión.",
        });
        return;
      }

      const payload = {
        titulo: formData.titulo.trim(),
        descripcion: formData.descripcion.trim(),
        idTag: Number(formData.idTag),
        idUsuario: authorId,
      };

      const response = await api.post("/blogs", payload);

      const selectedTagObj = tagsList.find(
        (t) => Number(t.idTag ?? t.id) === Number(formData.idTag),
      );
      const fullName = [user.nombre, user.apellidoP, user.apellidoM]
        .filter(Boolean)
        .join(" ");

      const createdBlog = response.data || {
        ...payload,
        idBlog: Date.now(),
        nombreTag:
          selectedTagObj?.tag || selectedTagObj?.nombreTag || "General",
        nombreUsuario: fullName || user.correo || "Usuario",
      };

      setBlogPosts((prev) => [createdBlog, ...prev]);
      handleCloseModal();
    } catch (err) {
      console.error("Error al publicar el blog:", err);
      setFormErrors({
        general:
          err.response?.data?.message ||
          "Error al publicar el blog. Verifica los datos ingresados.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const tags = [];
  blogPosts.forEach((post) => {
    if (post.nombreTag && !tags.includes(post.nombreTag)) {
      tags.push(post.nombreTag);
    }
  });

  function handleTagFilter(tag) {
    setSelectedTag((prev) => (prev === tag ? "" : tag));
  }

  function handleClearTag() {
    setSelectedTag("");
  }

  const posts = selectedTag
    ? blogPosts.filter((post) => post.nombreTag === selectedTag)
    : blogPosts;

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Text variant="h2" className="avantflix-section-title mb-0">
          Blog y Noticias de Anime
        </Text>
      </div>

      {loading ? (
        <div className="text-center text-muted py-5">
          Cargando publicaciones...
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <>
          <div className="d-flex gap-2 flex-wrap mb-4">
            {tags.map((tag) => (
              <Button
                key={tag}
                variant={selectedTag === tag ? "danger" : "outline-secondary"}
                onClick={() => handleTagFilter(tag)}
              >
                {tag}
              </Button>
            ))}
            {selectedTag && (
              <Button variant="outline-light" onClick={handleClearTag}>
                Ver todas ✕
              </Button>
            )}
          </div>

          {posts.length === 0 ? (
            <div className="text-center text-muted py-5">
              No hay publicaciones disponibles.
            </div>
          ) : (
            <div className="row g-4">
              {posts.map((post) => (
                <div key={post.idBlog} className="col-md-6 col-lg-4">
                  <BlogCard post={post} />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton className="avantflix-modal-header-dark">
          <Modal.Title>Nueva Publicación</Modal.Title>
        </Modal.Header>
        <Modal.Body className="avantflix-modal-body-dark">
          <form onSubmit={handlePublishBlog} className="avantflix-form-dark">
            {formErrors.general && (
              <div className="alert alert-danger py-2">
                {formErrors.general}
              </div>
            )}

            <Input
              name="titulo"
              label="Título"
              placeholder="Ej: Estrenos imperdibles de la temporada"
              value={formData.titulo}
              onChange={handleChange}
              error={formErrors.titulo}
            />

            <div className="mb-3">
              <label className="form-label">Tag / Categoría</label>
              {tagsList.length > 0 ? (
                <select
                  name="idTag"
                  className={`form-select ${formErrors.idTag ? "is-invalid" : ""}`}
                  value={formData.idTag}
                  onChange={handleChange}
                >
                  <option value="">Selecciona un tag...</option>
                  {tagsList.map((t) => {
                    const tagId = t.idTag ?? t.id;
                    return (
                      <option key={tagId} value={tagId}>
                        {t.tag || t.nombreTag || t.nombre}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="number"
                  name="idTag"
                  className={`form-control ${formErrors.idTag ? "is-invalid" : ""}`}
                  placeholder="ID del Tag (Ej: 1)"
                  value={formData.idTag}
                  onChange={handleChange}
                />
              )}
              {formErrors.idTag && (
                <div className="invalid-feedback">{formErrors.idTag}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Descripción / Contenido</label>
              <textarea
                name="descripcion"
                rows="4"
                className={`form-control ${formErrors.descripcion ? "is-invalid" : ""}`}
                placeholder="Escribe el contenido de tu publicación..."
                value={formData.descripcion}
                onChange={handleChange}
              />
              {formErrors.descripcion && (
                <div className="invalid-feedback">{formErrors.descripcion}</div>
              )}
            </div>

            <Button
              type="submit"
              variant="danger"
              className="w-100 avantflix-btn-primary mt-2"
              disabled={submitting}
            >
              {submitting ? "Publicando..." : "Publicar"}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default Blog;
