import HeroBanner from '../components/organisms/HeroBanner'
import AnimeCard from '../components/organisms/AnimeCard'
import ProductCard from '../components/organisms/ProductCard'
import Text from '../components/atoms/Text'

function Home({ animes = [], products = [], onAddToCart }) {
  return (
    <div>
      <HeroBanner anime={animes[0] || null} />

      <div className="container py-5">
        <Text variant="h2" className="avantflix-section-title mb-4">
          Temporadas actuales
        </Text>

        <div className="row g-4 mb-5">
          {animes.map((anime, index) => (
            <div key={anime.id || anime.idAnime || index} className="col-sm-6 col-lg-3">
              <AnimeCard anime={anime} />
            </div>
          ))}
        </div>

        <Text variant="h2" className="avantflix-section-title mb-4">
          Productos destacados
        </Text>

        {products.length === 0 ? (
          <Text variant="p" className="text-muted">
            No hay productos disponibles en este momento.
          </Text>
        ) : (
          <div className="row g-4">
            {products.map((item, index) => (
              <div key={item.id || item.idProducto || index} className="col-sm-6 col-lg-3">
                <ProductCard product={item} onAddToCart={onAddToCart} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Home