import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "../Layouts/Layout";
import CardDesk from "../pages/CardDesk";
import CardTelegram from "../pages/CardTellegram";
import NotFound from "../pages/NotFound";

const RouteCards = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<CardDesk />} />
          <Route path="/card-telegram" element={<CardTelegram />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default RouteCards;
