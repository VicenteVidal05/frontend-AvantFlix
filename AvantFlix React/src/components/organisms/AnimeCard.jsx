import { useNavigate } from "react-router-dom";
import CardBody from "../molecules/CardBody";
import AnimeInfo from "../molecules/AnimeInfo";
import Button from "../atoms/Button";

function AnimeCard({ anime }) {
  const navigate = useNavigate();

  if (!anime) {
    return null;
  }

  const animeId = anime.idAnime ?? anime.id;

  function handleDetail() {
    if (animeId !== undefined && animeId !== null) {
      navigate(`/anime/${animeId}`);
    }
  }

  return (
    <div className="card avantflix-card h-100">
      <CardBody
        imageSrc={
          anime.imagenUrl ||
          "https://placehold.co/400x560/1a1a1a/ffffff?text=AvantFlix"
        }
        imageAlt={anime.titulo || "Anime"}
      >
        <AnimeInfo
          season={anime.temporada}
          title={anime.titulo}
          synopsis={anime.sinopsis}
          rating={anime.calificacion}
        />
        <div className="px-3 pb-3">
          <Button variant="danger" onClick={handleDetail} className="w-100">
            ▶ Ver episodios
          </Button>
        </div>
      </CardBody>
    </div>
  );
}

export default AnimeCard;
