import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutTemplate, BrainCircuit, Menu, X, LogOut, Clock, Palette, Users, Radio } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import { supabase } from "../utils/supabase";
import ModalConfirm from "./ui/ModalConfirm";

/* ── Botão de logout reutilizável ── */
const LogoutButton = ({ fullWidth = false }) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLogout = async () => {
    await signOut();
    toast.info("Sessão encerrada");
    navigate("/login", { replace: true });
  };

  return (
    <>
      <button
        id="btn-logout"
        onClick={() => setShowConfirm(true)}
        title="Sair"
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
          text-slate-400 border border-transparent
          hover:text-red-400 hover:bg-red-500/10
          transition-all duration-200
          ${fullWidth ? "w-full" : ""}`}
      >
        <LogOut size={16} />
        <span className={fullWidth ? "" : "hidden lg:inline"}>Sair</span>
      </button>

      <ModalConfirm
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleLogout}
        title="Encerrar Sessão"
        message="Deseja realmente sair do sistema?"
        confirmText="Sair"
        type="danger"
      />
    </>
  );
};

const Header = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { session } = useAuth();
  const [nomeSaudacao, setNomeSaudacao] = useState("");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchUser() {
      if (session?.user?.id) {
        const { data, error } = await supabase
          .from("usuarios")
          .select("nome_saudacao")
          .eq("auth_user_id", session.user.id)
          .single();

        if (error) {
          console.error("Erro ao buscar saudação:", error);
        } else if (data?.nome_saudacao) {
          setNomeSaudacao(data.nome_saudacao);
        }
      }
    }
    fetchUser();
  }, [session]);

  const isActive = (linkItem) => {
    return location.pathname === linkItem.path
      ? `${linkItem.name === "Gera Cards" ? "bg-primary/20 text-white border-primary/50 hover:bg-primary/30" : "bg-primary/20 text-white border-primary/50 hover:bg-primary/30"}`
      : `text-slate-400 hover:text-white border-white/20 hover:bg-white/5 hover:text-white`;
  };

  const navLinks = [
    { name: "Gera Cards", path: "/", icon: LayoutTemplate },
    { name: "Scalation", path: "/scalation", icon: BrainCircuit },
    { name: "Paradas (N.P.)", path: "/notificacoes", icon: Radio },
    { name: "Equipe", path: "/equipe", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-md border-b border-white/10 shadow-lg">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex items-center justify-between h-16 xl:h-20">

          {/* Logo e Relógio */}
          <div className="shrink-0 flex items-center gap-6">
            <div className="flex items-center gap-2 group cursor-pointer">
              <div className={`p-2 xl:p-3 bg-linear-to-tr rounded-lg group-hover:shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all duration-300 ${location.pathname === "/"
                ? "from-primary to-emerald-500 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
                : "from-primary to-emerald-500 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
                }`}>
                <BrainCircuit className="h-6 w-6 xl:h-8 xl:w-8 text-white" />
              </div>
              <h1 className={`text-2xl xl:text-3xl font-light tracking-[0.3em] uppercase bg-clip-text text-transparent bg-linear-to-r ${location.pathname === "/"
                ? "from-emerald-500 to-teal-500"
                : "from-primary to-emerald-400"
                }`}>
                Orion
              </h1>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-white/50 bg-black/20 px-3 py-1.5 rounded-full border border-white/5 shadow-inner">
              <Clock size={14} className="text-primary" />
              <div className="flex font-mono text-sm tabular-nums">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }).split('').map((char, idx) => (
                  <span key={idx} className="inline-block w-[9px] text-center">
                    {char}
                  </span>
                ))}
              </div>
            </div>

            {/* Seletor de Cores */}
            <ThemeSwitcher />
          </div>

          {/* Bem vindo */}
          <div className="hidden md:flex flex-1 justify-center items-center">
            {nomeSaudacao && (
              <span className="text-white/70 text-sm font-medium px-4 py-1.5 bg-white/5 rounded-full border border-white/5">
                Bem-vindo(a), <strong className="text-primary">{nomeSaudacao}</strong>!
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2 xl:space-x-3 shrink-0">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-4 xl:px-5 py-2 xl:py-2.5 rounded-lg text-sm xl:text-base font-medium transition-all duration-300 border ${isActive(link)}`}
              >
                <link.icon size={18} className="mr-2 xl:mr-2.5" />
                {link.name}
              </Link>
            ))}

            <div className="w-px h-6 bg-white/10 mx-4" />
            <LogoutButton />
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
          }`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 bg-slate-900/90 border-t border-white/5 mx-4 mb-4 rounded-xl backdrop-blur-xl">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 border ${isActive(link)}`}
            >
              <link.icon size={20} className="mr-3" />
              {link.name}
            </Link>
          ))}

          <div className="pt-1 border-t border-white/5 mt-1">
            <LogoutButton fullWidth />
          </div>
        </div>
      </div>
    </header>
  );
};

const ThemeSwitcher = () => {
  const colors = [
    "#00CED1", // Teal Original
    "#FBBF24", // Amber
    "#3B82F6", // Blue
    "#8B5CF6", // Violet
    "#EC4899", // Pink
    "#10B981", // Emerald
    "#F43F5E", // Rose
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const changeColor = () => {
    const nextIndex = (currentIndex + 1) % colors.length;
    setCurrentIndex(nextIndex);
    document.documentElement.style.setProperty('--primary-dynamic', colors[nextIndex]);

    // Salvar no localStorage para persistir
    localStorage.setItem('orion-theme-color', colors[nextIndex]);
  };

  // Recuperar cor ao carregar
  useEffect(() => {
    const savedColor = localStorage.getItem('orion-theme-color');
    if (savedColor) {
      document.documentElement.style.setProperty('--primary-dynamic', savedColor);
      const index = colors.indexOf(savedColor);
      if (index !== -1) setCurrentIndex(index);
    }
  }, []);

  return (
    <button
      onClick={changeColor}
      className="p-1.5 px-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all group flex items-center gap-2"
      title="Trocar Cor do Tema"
    >
      <Palette size={14} className="text-white/50 group-hover:text-primary transition-colors" />
      <div
        className="w-3.5 h-3.5 rounded-full transition-transform duration-300 group-hover:scale-110 border border-white/20"
        style={{ backgroundColor: 'var(--primary-dynamic)' }}
      />
    </button>
  );
};

export default Header;
