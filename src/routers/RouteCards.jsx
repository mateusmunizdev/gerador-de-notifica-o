import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Layout from "../Layouts/Layout";
import CardDesk from "../pages/CardDesk";
import Scalation from "../pages/Scalation";
import NotFound from "../pages/NotFound";
import Login from "../pages/Login";
import ResetPassword from "../pages/Login/ResetPassword";
import ProtectedRoute from "../components/ProtectedRoute";
import EquipeOst from "../pages/EquipeOst/index.jsx";
import NotificacoesParada from "../pages/NotificacoesParada/index.jsx";
import VisualizacaoNP from "../pages/NotificacoesParada/Visualizacao.jsx";

const RouteCards = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota pública */}
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Rotas protegidas */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CardDesk />} />
          <Route path="/scalation" element={<Scalation />} />
          <Route path="/notificacoes" element={<NotificacoesParada />} />
          <Route path="/notificacoes/visualizacao" element={<VisualizacaoNP />} />
          <Route path="/equipe" element={<EquipeOst />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default RouteCards;
