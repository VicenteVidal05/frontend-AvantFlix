import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Text from "../components/atoms/Text";
import Input from "../components/atoms/Input";
import Button from "../components/atoms/Button";
import api from "../services/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = "El correo electrónico es obligatorio";
    }
    if (!password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const response = await api.post("/auth/login", {
        correo: email,
        clave: password,
      });

      const data = response.data;

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      onLogin({
        id: data.idUsuario,
        idUsuario: data.idUsuario,
        name: data.nombre || email.split("@")[0],
        apellidoP: data.apellidoP,
        email: data.correo,
        correo: data.correo,
        role: data.rol,
        idCarrito: data.idCarrito,
        token: data.token,
      });

      if (data.rol && data.rol.toUpperCase().includes("ADMIN")) {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      if (err.response && err.response.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg("Correo o contraseña incorrectos.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-5 avantflix-auth-container">
      <div className="payment-success-wrapper p-4">
        <Text variant="h3" className="text-center mb-4">
          Iniciar Sesión
        </Text>

        {errorMsg && (
          <div className="alert alert-danger mb-3" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="avantflix-form-dark">
          <Input
            name="email"
            type="email"
            label="Correo electrónico"
            placeholder="admin@avantflix.cl o tu correo"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrorMsg("");
              setErrors({});
            }}
            error={errors.email}
          />
          <Input
            name="password"
            type="password"
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrorMsg("");
              setErrors({});
            }}
            error={errors.password}
          />
          <Button
            type="submit"
            variant="danger"
            className="w-100 avantflix-btn-primary mb-3"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </Button>
        </form>

        <div className="text-center mt-3">
          <Text variant="span" className="text-muted small">
            ¿No tienes cuenta?{" "}
            <Link to="/register" className="avantflix-link-primary">
              Regístrate aquí
            </Link>
          </Text>
        </div>
      </div>
    </div>
  );
}

export default Login;
