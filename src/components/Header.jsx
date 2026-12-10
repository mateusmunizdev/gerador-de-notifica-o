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
    try {
      await signOut();
      toast.info("Sessão encerrada");
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Erro ao encerrar sessão:", err);
      toast.error("Não foi possível encerrar a sessão.");
    }
  };

  return (
    <>
      <button
        id="btn-logout"
        onClick={() => setShowConfirm(true)}
        title="Sair"
        className={`flex items-center gap-1.5 px-2 lg:px-2.5 py-1.5 rounded-lg text-xs lg:text-sm font-medium
          text-slate-400 border border-transparent
          hover:text-red-400 hover:bg-red-500/10
          transition-all duration-200
          ${fullWidth ? "w-full" : ""}`}
      >
        <LogOut size={15} />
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
    <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-white/10 shadow-lg w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">

          {/* Logo e Relógio */}
          <div className="shrink-0 flex items-center gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2 group cursor-pointer">
              <div className="p-1.5 sm:p-2 bg-gradient-to-tr rounded-lg from-primary to-emerald-500 shadow-[0_0_15px_rgba(0,206,209,0.3)] transition-all duration-300">
                <BrainCircuit className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-light tracking-[0.2em] sm:tracking-[0.3em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-400">
                Orion
              </h1>
            </div>

            {/* Relógio só em telas grandes (xl+) */}
            <div className="hidden xl:flex items-center gap-1.5 text-white/50 bg-black/20 px-2.5 py-1 rounded-full border border-white/5 shadow-inner">
              <Clock size={13} className="text-primary" />
              <div className="flex font-mono text-xs tabular-nums">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }).split('').map((char, idx) => (
                  <span key={idx} className="inline-block w-[8px] text-center">
                    {char}
                  </span>
                ))}
              </div>
            </div>

            {/* Seletor de Cores */}
            <ThemeSwitcher />
          </div>

          {/* Bem vindo (apenas em telas grandes para não quebrar a navegação) */}
          <div className="hidden xl:flex flex-1 justify-center items-center px-2">
            {nomeSaudacao && (
              <span className="text-white/70 text-xs font-medium px-3 py-1 bg-white/5 rounded-full border border-white/5 truncate max-w-[200px]">
                Bem-vindo(a), <strong className="text-primary">{nomeSaudacao}</strong>!
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5 shrink-0">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-2 sm:px-2.5 lg:px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all duration-300 border whitespace-nowrap ${isActive(link)}`}
              >
                <link.icon size={15} className="mr-1.5 shrink-0" />
                <span>{link.name}</span>
              </Link>
            ))}

            <div className="w-px h-5 bg-white/10 mx-1.5 lg:mx-2.5" />
            <LogoutButton />
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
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
