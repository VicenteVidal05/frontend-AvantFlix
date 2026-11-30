import { Navigate } from "react-router-dom";

export default function ProtectedUserRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
