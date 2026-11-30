import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Text from "../components/atoms/Text";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import api from "../services/api";

function BlogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchBlogDetail = async () => {
      try {
        setLoading(true);
        let found = null;

        try {
          const res = await api.get(`/blogs/${id}`);
          if (res.data) {
            found = res.data;
          }
        } catch {
          const allRes = await api.get("/blogs");
          const list = Array.isArray(allRes.data) ? allRes.data : [];
          found = list.find((b) => Number(b.idBlog ?? b.id) === Number(id));
        }

        if (active) {
          setPost(found || null);
        }
      } catch (err) {
        console.error("Error al cargar el detalle del blog:", err);
        if (active) setPost(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchBlogDetail();

    return () => {
      active = false;
    };
  }, [id]);

  function handleBack() {
    navigate(-1);
  }

  if (loading) {
    return (
      <div className="container py-5 text-center text-muted">
        Cargando publicación...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container py-5 text-center">
        <Text variant="h3" className="text-muted mb-4">
          Artículo no encontrado
        </Text>
        <Button
          variant="danger"
          className="avantflix-btn-primary"
          onClick={() => navigate("/blog")}
        >
          Volver al Blog
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-5 avantflix-contact-container">
      <Button variant="outline-light" onClick={handleBack} className="mb-4">
        ← Volver
      </Button>
      <Badge variant="secondary" className="mb-3">
        {post.nombreTag || "General"}
      </Badge>
      <Text variant="h1" className="mb-3">
        {post.titulo}
      </Text>
      <div className="d-flex gap-3 text-muted small mb-4">
        <Text variant="span">
          Por {post.nombreUsuario || "Equipo AvantFlix"}
        </Text>
      </div>
      <Text variant="p" className="avantflix-blog-content mt-4">
        {post.descripcion}
      </Text>
    </div>
  );
}

export default BlogDetail;
