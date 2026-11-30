import Text from "../components/atoms/Text";
import Image from "../components/atoms/Image";

function About() {
  return (
    <div className="container py-5">
      <Text variant="h2" className="avantflix-section-title mb-4">
        Sobre AvantFlix
      </Text>
      <div className="row g-5 align-items-center mb-5">
        <div className="col-md-6">
          <Text variant="h3" className="mb-3">
            Nuestra Misión
          </Text>
          <Text variant="p" className="text-muted mb-3 avantflix-about-text">
            AvantFlix nació como una respuesta a la necesidad de la comunidad
            otaku en Latinoamérica de contar con una plataforma unificada:
            streaming en alta fidelidad y una tienda con mercancía 100% original
            y licenciada.
          </Text>
          <Text variant="p" className="text-muted avantflix-about-text">
            Trabajamos directamente con distribuidores oficiales en Japón y las
            principales editoriales para asegurar que cada manga, figura y
            accesorio que llega a tus manos cumpla con los estándares más
            exigentes de autenticidad y calidad.
          </Text>
        </div>
      </div>
      <div className="row g-4 text-center mt-3">
        <div className="col-md-4">
          <div className="p-4 avantflix-panel-dark h-100">
            <Text variant="h4" className="mb-2 avantflix-text-primary">
              +100
            </Text>
            <Text variant="h6" className="mb-2">
              Títulos en Transmisión
            </Text>
            <Text variant="p" className="text-muted small mb-0">
              Simulcasts y clásicos actualizados cada temporada.
            </Text>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-4 avantflix-panel-dark h-100">
            <Text variant="h4" className="mb-2 avantflix-text-primary">
              100%
            </Text>
            <Text variant="h6" className="mb-2">
              Merchandising Oficial
            </Text>
            <Text variant="p" className="text-muted small mb-0">
              Certificados de autenticidad en todas las figuras.
            </Text>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-4 avantflix-panel-dark h-100">
            <Text variant="h4" className="mb-2 avantflix-text-primary">
              Envío Rápido
            </Text>
            <Text variant="h6" className="mb-2">
              Cobertura Nacional
            </Text>
            <Text variant="p" className="text-muted small mb-0">
              Entregas con seguimiento detallado en tiempo real.
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
