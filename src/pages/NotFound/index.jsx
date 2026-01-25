import { Link } from "react-router-dom";

const NotFound = () => {
  return <>
  <div className="flex items-center justify-center h-screen bg-slate-900">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-white mb-4">404</h1>
      <p className="text-white/60 mb-5">Página não encontrada</p>
      <Link to="/" className="bg-purple-500 text-white px-4 py-2 rounded-lg mt-4">Voltar para a página inicial</Link>
    </div>
  </div>
  </>;
};

export default NotFound;
