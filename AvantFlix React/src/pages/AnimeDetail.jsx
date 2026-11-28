import { useParams, useNavigate } from "react-router-dom";
import Image from "../components/atoms/Image";
import Text from "../components/atoms/Text";
import Button from "../components/atoms/Button";
import Badge from "../components/atoms/Badge";
import ProductCard from "../components/organisms/ProductCard";

function AnimeDetail({ animes = [], products = [], onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const anime = animes.find((a) => Number(a.idAnime ?? a.id) === Number(id));

  if (!anime) {
    return (
      <div className="container py-5 text-center">
        <Text variant="h3" className="text-muted mb-4">
          {animes.length === 0 ? "Cargando anime..." : "Anime no encontrado"}
        </Text>
        <Button variant="danger" onClick={() => navigate("/categories")}>
          Volver al catálogo
        </Button>
      </div>
    );
  }

  const animeId = anime.idAnime ?? anime.id;
  const titulo = anime.titulo || anime.nombre || anime.title || "Sin título";
  const portada =
    anime.imagenUrl ||
    anime.portada ||
    anime.cover ||
    "https://placehold.co/400x560/1a1a1a/ffffff?text=AvantFlix";
  const temporada = anime.temporada || anime.season || "Temporada 1";
  const calificacion =
    anime.calificacion ?? anime.puntuacion ?? anime.rating ?? "N/A";
  const totalEpisodios = Number(
    anime.episodios ?? anime.cantidadEpisodios ?? anime.episodes ?? 0,
  );
  const sinopsis =
    anime.sinopsis ||
    anime.descripcion ||
    anime.synopsis ||
    "Sin sinopsis disponible.";

  const rawGeneros =
    anime.genero || anime.generos || anime.genre || anime.nombreGenero || [];
  const generos = Array.isArray(rawGeneros)
    ? rawGeneros.map((g) =>
        typeof g === "object" ? g.nombre || g.nombreGenero : g,
      )
    : typeof rawGeneros === "string" && rawGeneros.trim()
      ? rawGeneros
          .split(",")
          .map((g) => g.trim())
          .filter(Boolean)
      : [];

  const rawRelated = Array.isArray(anime.productosRelacionados)
    ? anime.productosRelacionados
    : [];

  const relatedProducts =
    rawRelated.length > 0 && typeof rawRelated[0] === "object"
      ? rawRelated
      : products.filter((p) => {
          const prodId = p.idProducto ?? p.id;
          return (
            Number(p.idAnime) === Number(animeId) || rawRelated.includes(prodId)
          );
        });

  const episodeCount = Math.min(totalEpisodios, 12);
  const episodeList = Array.from({ length: episodeCount }, (_, i) => i + 1);

  return (
    <div className="container py-5">
      <Button
        variant="outline-light"
        onClick={() => navigate(-1)}
        className="mb-4"
      >
        ← Volver
      </Button>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <Image
            src={portada}
            alt={titulo}
            style={{ borderRadius: "8px", width: "100%" }}
          />
        </div>
        <div className="col-md-8">
          <Badge variant="danger" className="mb-3 avantflix-badge-season">
            {temporada}
          </Badge>
          <Text variant="h1" className="mb-2">
            {titulo}
          </Text>
          <Text
            variant="p"
            className="mb-3"
            style={{ color: "var(--color-accent)" }}
          >
            ★ {calificacion} — {totalEpisodios} episodios
          </Text>

          {generos.length > 0 && (
            <div className="d-flex gap-2 mb-3 flex-wrap">
              {generos.map((g) => (
                <Badge key={g} variant="secondary">
                  {g}
                </Badge>
              ))}
            </div>
          )}

          <Text variant="p" className="text-muted mb-4">
            {sinopsis}
          </Text>
          <Button variant="danger">▶ Ver episodio 1</Button>
        </div>
      </div>

      <Text variant="h4" className="avantflix-section-title mb-3">
        Episodios disponibles
      </Text>
      {episodeList.length === 0 ? (
        <Text variant="p" className="text-muted mb-5">
          No hay episodios registrados para este anime.
        </Text>
      ) : (
        <ul className="list-group mb-5">
          {episodeList.map((num) => (
            <li
              key={num}
              className="list-group-item d-flex justify-content-between align-items-center"
              style={{
                backgroundColor: "var(--color-bg-card)",
                borderColor: "var(--color-border)",
                color: "var(--color-text-light)",
              }}
            >
              <Text variant="span">
                Ep. {num} — Episodio {num}
              </Text>
              <Button variant="outline-danger">▶ Ver</Button>
            </li>
          ))}
          {totalEpisodios > 12 && (
            <li
              className="list-group-item"
              style={{
                backgroundColor: "var(--color-secondary)",
                borderColor: "var(--color-border)",
                color: "var(--color-text-muted)",
                textAlign: "center",
              }}
            >
              ... y {totalEpisodios - 12} episodios más disponibles
            </li>
          )}
        </ul>
      )}

      {relatedProducts.length > 0 && (
        <>
          <Text variant="h4" className="avantflix-section-title mb-4">
            Merchandising relacionado
          </Text>
          <div className="row g-4">
            {relatedProducts.map((product) => (
              <div
                key={product.idProducto ?? product.id}
                className="col-sm-6 col-lg-4"
              >
                <ProductCard product={product} onAddToCart={onAddToCart} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default AnimeDetail;
