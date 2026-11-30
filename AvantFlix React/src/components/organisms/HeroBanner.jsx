import { useNavigate } from "react-router-dom";
import Text from "../atoms/Text";
import Button from "../atoms/Button";
import Badge from "../atoms/Badge";
import Image from "../atoms/Image";

function HeroBanner({ anime }) {
  const navigate = useNavigate();

  if (!anime) {
    return null;
  }

  const animeId = anime.idAnime ?? anime.id;

  function handleWatch() {
    navigate(`/anime/${animeId}`);
  }

  function handleCatalog() {
    navigate("/categories");
  }

  return (
    <section className="avantflix-banner">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-7 mb-4 mb-lg-0">
            <Badge variant="danger" className="mb-3 avantflix-badge-season">
              {anime.temporada}
            </Badge>
            <Text variant="h1" className="display-4 fw-bold mb-3">
              {anime.titulo}
            </Text>
            <Text variant="p" className="lead mb-2 avantflix-banner-synopsis">
              {anime.sinopsis}
            </Text>
            <Text variant="p" className="mb-4 avantflix-text-accent">
              ★ {anime.calificacion} — {anime.episodios} episodios
            </Text>
            <div className="d-flex gap-3 flex-wrap">
              <Button
                variant="danger"
                className="avantflix-btn-primary"
                onClick={handleWatch}
              >
                ▶ Ver ahora
              </Button>
              <Button variant="outline-light" onClick={handleCatalog}>
                Ver catálogo completo
              </Button>
            </div>
          </div>
          <div className="col-lg-5 text-center">
            <Image
              src={anime.imagenUrl}
              alt={anime.titulo}
              className="avantflix-banner-img"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
