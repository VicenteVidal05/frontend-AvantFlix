import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Text from "../components/atoms/Text";
import Input from "../components/atoms/Input";
import Button from "../components/atoms/Button";
import api from "../services/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

function Register() {
  const [formData, setFormData] = useState(initialForm);
  const [registered, setRegistered] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    }
    if (!formData.email.trim()) {
      newErrors.email = "El correo electrónico es obligatorio";
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await api.post("/users/register", {
        nombre: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setRegistered(true);
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      console.error("Error al registrar usuario:", err.response?.data || err);
      setServerError(
        err.response?.data?.message ||
          "No se pudo completar el registro. Verifica tus datos.",
      );
    }
  }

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
          <Input
            name="name"
            label="Nombre completo"
            placeholder="Ej: Daniel Vargas"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />
          <Input
            name="email"
            type="email"
            label="Correo electrónico"
            placeholder="Ej: daniel@ejemplo.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <Input
            name="password"
            type="password"
            label="Contraseña"
            placeholder="Crea una contraseña segura"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />
          <Button
            type="submit"
            variant="danger"
            className="w-100 avantflix-btn-primary mb-3"
          >
            Registrarse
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
