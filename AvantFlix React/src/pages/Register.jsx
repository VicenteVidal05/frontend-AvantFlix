import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Text from "../components/atoms/Text";
import Input from "../components/atoms/Input";
import Button from "../components/atoms/Button";
import api from "../services/api";

const initialForm = {
  nombre: "",
  apellidoP: "",
  apellidoM: "",
  correo: "",
  clave: "",
  direccion: "",
  idRegion: "",
  idComuna: "",
};

function Register() {
  const [formData, setFormData] = useState(initialForm);
  const [regionsList, setRegionsList] = useState([]);
  const [communesList, setCommunesList] = useState([]);
  const [defaultUserRoleId, setDefaultUserRoleId] = useState(2);
  const [registered, setRegistered] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const getRegionId = (r) => r.idRegion ?? r.id;
  const getRegionName = (r) => r.region || r.nombre || "";
  const getCommuneId = (c) => c.idComuna ?? c.id;
  const getCommuneName = (c) => c.comuna || c.nombre || "";

  useEffect(() => {
    let active = true;
    const loadCatalogs = async () => {
      const [regRes, comRes, rolRes] = await Promise.allSettled([
        api.get("/regiones"),
        api.get("/comunas"),
        api.get("/roles"),
      ]);

      if (!active) return;

      if (regRes.status === "fulfilled" && Array.isArray(regRes.value.data)) {
        setRegionsList(regRes.value.data);
      }
      if (comRes.status === "fulfilled" && Array.isArray(comRes.value.data)) {
        setCommunesList(comRes.value.data);
      }
      if (rolRes.status === "fulfilled" && Array.isArray(rolRes.value.data)) {
        const userRole = rolRes.value.data.find((r) =>
          ["USER", "USUARIO", "CLIENTE"].includes(
            String(r.rol || r.nombre || "").toUpperCase(),
          ),
        );
        if (userRole) {
          setDefaultUserRoleId(Number(userRole.idRol ?? userRole.id));
        }
      }
    };

    loadCatalogs();
    return () => {
      active = false;
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === "idRegion") {
      setFormData((prev) => ({
        ...prev,
        idRegion: value,
        idComuna: "",
      }));
      setErrors((prev) => ({
        ...prev,
        idRegion: undefined,
        idComuna: undefined,
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const newErrors = {};
    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }
    if (!formData.apellidoP.trim()) {
      newErrors.apellidoP = "El apellido paterno es obligatorio";
    }
    if (!formData.apellidoM.trim()) {
      newErrors.apellidoM = "El apellido materno es obligatorio";
    }
    if (!formData.correo.trim()) {
      newErrors.correo = "El correo electrónico es obligatorio";
    }
    if (!formData.clave || formData.clave.length < 6) {
      newErrors.clave = "La contraseña debe tener al menos 6 caracteres";
    }
    if (!formData.direccion.trim()) {
      newErrors.direccion = "La dirección es obligatoria";
    }
    if (!formData.idRegion) {
      newErrors.idRegion = "Selecciona una región";
    }
    if (!formData.idComuna) {
      newErrors.idComuna = "Selecciona una comuna";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Contrato exacto esperado por Swagger
    const payload = {
      nombre: formData.nombre.trim(),
      apellidoP: formData.apellidoP.trim(),
      apellidoM: formData.apellidoM.trim(),
      correo: formData.correo.trim(),
      clave: formData.clave,
      direccion: formData.direccion.trim(),
      idRol: Number(defaultUserRoleId),
      idComuna: Number(formData.idComuna),
    };

    try {
      setSubmitting(true);
      await api.post("/auth/register", payload);
      setRegistered(true);
      setErrors({});
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      console.error("Error al registrar usuario:", err.response?.data || err);
      setServerError(
        err.response?.data?.message ||
          "No se pudo completar el registro. Verifica tus datos.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const filteredCommunes = formData.idRegion
    ? communesList.filter(
        (c) =>
          Number(c.idRegion ?? c.region?.idRegion ?? c.region?.id) ===
          Number(formData.idRegion),
      )
    : [];

  return (
    <div className="container py-5 avantflix-auth-container">
      <div className="payment-success-wrapper p-4">
        <Text variant="h3" className="text-center mb-4">
          Crear Cuenta
        </Text>

        {registered && (
          <div className="alert alert-success mb-3" role="alert">
            ¡Cuenta creada exitosamente! Redirigiendo a inicio de sesión...
          </div>
        )}

        {serverError && (
          <div className="alert alert-danger mb-3" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="avantflix-form-dark">
          <div className="row g-3">
            <div className="col-md-4">
              <Input
                name="nombre"
                label="Nombre"
                placeholder="Ej: Daniel"
                value={formData.nombre}
                onChange={handleChange}
                error={errors.nombre}
              />
            </div>
            <div className="col-md-4">
              <Input
                name="apellidoP"
                label="Apellido Paterno"
                placeholder="Ej: Vargas"
                value={formData.apellidoP}
                onChange={handleChange}
                error={errors.apellidoP}
              />
            </div>
            <div className="col-md-4">
              <Input
                name="apellidoM"
                label="Apellido Materno"
                placeholder="Ej: Soto"
                value={formData.apellidoM}
                onChange={handleChange}
                error={errors.apellidoM}
              />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <Input
                name="correo"
                type="email"
                label="Correo electrónico"
                placeholder="Ej: daniel@ejemplo.com"
                value={formData.correo}
                onChange={handleChange}
                error={errors.correo}
              />
            </div>
            <div className="col-md-6">
              <Input
                name="clave"
                type="password"
                label="Contraseña"
                placeholder="Crea una contraseña segura"
                value={formData.clave}
                onChange={handleChange}
                error={errors.clave}
              />
            </div>
          </div>

          <Input
            name="direccion"
            label="Dirección"
            placeholder="Ej: Av. Bernardo O'Higgins 123"
            value={formData.direccion}
            onChange={handleChange}
            error={errors.direccion}
          />

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Región</label>
              <select
                name="idRegion"
                className={`form-select ${errors.idRegion ? "is-invalid" : ""}`}
                value={formData.idRegion}
                onChange={handleChange}
              >
                <option value="">Selecciona región...</option>
                {regionsList.map((r) => (
                  <option key={getRegionId(r)} value={getRegionId(r)}>
                    {getRegionName(r)}
                  </option>
                ))}
              </select>
              {errors.idRegion && (
                <div className="invalid-feedback">{errors.idRegion}</div>
              )}
            </div>

            <div className="col-md-6">
              <label className="form-label">Comuna</label>
              <select
                name="idComuna"
                className={`form-select ${errors.idComuna ? "is-invalid" : ""}`}
                value={formData.idComuna}
                onChange={handleChange}
                disabled={!formData.idRegion}
              >
                <option value="">
                  {formData.idRegion
                    ? "Selecciona comuna..."
                    : "Primero selecciona una región..."}
                </option>
                {filteredCommunes.map((c) => (
                  <option key={getCommuneId(c)} value={getCommuneId(c)}>
                    {getCommuneName(c)}
                  </option>
                ))}
              </select>
              {errors.idComuna && (
                <div className="invalid-feedback">{errors.idComuna}</div>
              )}
            </div>
          </div>

          <Button
            type="submit"
            variant="danger"
            className="w-100 avantflix-btn-primary mb-3"
            disabled={submitting}
          >
            {submitting ? "Registrando..." : "Registrarse"}
          </Button>
        </form>

        <div className="text-center mt-3">
          <Text variant="span" className="text-muted small">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="avantflix-link-primary">
              Inicia sesión
            </Link>
          </Text>
        </div>
      </div>
    </div>
  );
}

export default Register;
