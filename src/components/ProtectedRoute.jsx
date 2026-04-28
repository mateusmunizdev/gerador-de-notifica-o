import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";

/**
 * Protege rotas privadas.
 * - Se a sessão ainda está carregando, exibe um spinner.
 * - Se não autenticado, redireciona para /login.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoadingSession } = useAuth();

  if (isLoadingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
