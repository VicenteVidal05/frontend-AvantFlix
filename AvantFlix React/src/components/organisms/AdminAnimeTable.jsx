import { useState } from "react";
import { Table, Modal } from "react-bootstrap";
import Text from "../atoms/Text";
import Button from "../atoms/Button";
import Input from "../atoms/Input";
import Badge from "../atoms/Badge";

const initialForm = {
  titulo: "",
  temporada: "",
  genero: "",
  sinopsis: "",
  episodios: "",
  calificacion: "",
  imagenUrl: "",
};

function AdminAnimeTable({ animes = [], onAdd, onEdit, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingAnime, setEditingAnime] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});

  function handleOpenAdd() {
    setEditingAnime(null);
    setFormData(initialForm);
    setErrors({});
    setShowModal(true);
  }

  function handleOpenEdit(anime) {
    setEditingAnime(anime);
    setFormData({
      titulo: anime.titulo || "",
      temporada: anime.temporada || "",
      genero: anime.genero || "",
      sinopsis: anime.sinopsis || "",
      episodios:
        anime.episodios !== undefined && anime.episodios !== null
          ? anime.episodios
          : "",
      calificacion:
        anime.calificacion !== undefined && anime.calificacion !== null
          ? anime.calificacion
          : "",
      imagenUrl: anime.imagenUrl || anime.imagenurl || "",
    });
    setErrors({});
    setShowModal(true);
  }

  function handleClose() {
    setShowModal(false);
    setEditingAnime(null);
    setFormData(initialForm);
    setErrors({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (!formData.titulo || !String(formData.titulo).trim()) {
      newErrors.titulo = "El título es obligatorio";
    }
    if (!formData.temporada || !String(formData.temporada).trim()) {
      newErrors.temporada = "La temporada es obligatoria";
    }
    if (!formData.genero || !String(formData.genero).trim()) {
      newErrors.genero = "El género es obligatorio";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      titulo: String(formData.titulo).trim(),
      temporada: String(formData.temporada).trim(),
      genero: String(formData.genero).trim(),
      sinopsis: String(formData.sinopsis).trim(),
      episodios: Number(formData.episodios) || 0,
      calificacion: Number(formData.calificacion) || 0,
      imagenUrl:
        String(formData.imagenUrl).trim() ||
        "https://placehold.co/400x560/1a1a1a/ffffff?text=Nuevo+Anime",
    };

    if (editingAnime) {
      onEdit({ ...editingAnime, ...payload });
    } else {
      onAdd(payload);
    }
    handleClose();
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Text variant="h4">Catálogo de Anime</Text>
        <Button variant="danger" onClick={handleOpenAdd}>
          + Agregar Anime
        </Button>
      </div>

      <Table responsive className="avantflix-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Título</th>
            <th>Temporada</th>
            <th>Género</th>
            <th>Episodios</th>
            <th>Rating</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {animes.map((anime) => (
            <tr key={anime.idAnime}>
              <td>{anime.idAnime}</td>
              <td>{anime.titulo}</td>
              <td>
                <Badge variant="danger" className="avantflix-badge-season">
                  {anime.temporada}
                </Badge>
              </td>
              <td>{anime.genero}</td>
              <td>{anime.episodios}</td>
              <td style={{ color: "var(--color-accent)" }}>
                ★ {anime.calificacion}
              </td>
              <td>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-light"
                    onClick={() => handleOpenEdit(anime)}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => onDelete(anime.idAnime)}
                  >
                    Eliminar
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header
          closeButton
          style={{
            backgroundColor: "var(--color-bg-card)",
            borderColor: "var(--color-border)",
            color: "var(--color-text-light)",
          }}
        >
          <Modal.Title>
            {editingAnime ? "Editar Anime" : "Agregar Anime"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body
          style={{
            backgroundColor: "var(--color-bg-card)",
            color: "var(--color-text-light)",
          }}
        >
          <form onSubmit={handleFormSubmit} className="avantflix-form-dark">
            <Input
              name="titulo"
              label="Título"
              placeholder="Ej: Demon Slayer"
              value={formData.titulo}
              onChange={handleChange}
              error={errors.titulo}
            />
            <Input
              name="temporada"
              label="Temporada"
              placeholder="Ej: Verano 2026"
              value={formData.temporada}
              onChange={handleChange}
              error={errors.temporada}
            />
            <Input
              name="genero"
              label="Género"
              placeholder="Ej: Acción, Fantasía"
              value={formData.genero}
              onChange={handleChange}
              error={errors.genero}
            />
            <Input
              name="sinopsis"
              label="Sinopsis"
              placeholder="Descripción breve del anime"
              value={formData.sinopsis}
              onChange={handleChange}
              error={errors.sinopsis}
            />
            <Input
              name="episodios"
              label="Episodios"
              type="number"
              placeholder="Ej: 24"
              value={formData.episodios}
              onChange={handleChange}
              error={errors.episodios}
            />
            <Input
              name="calificacion"
              label="Rating (0-10)"
              type="number"
              step="0.1"
              placeholder="Ej: 9.2"
              value={formData.calificacion}
              onChange={handleChange}
              error={errors.calificacion}
            />
            <Input
              name="imagenUrl"
              label="URL de portada"
              placeholder="https://..."
              value={formData.imagenUrl}
              onChange={handleChange}
              error={errors.imagenUrl}
            />
            <Button type="submit" variant="danger" className="w-100 mt-2">
              {editingAnime ? "Guardar cambios" : "Agregar"}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default AdminAnimeTable;
