import "./login.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Loader2, BrainCircuit } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";

/* ─────────────────────────────────────────────
   Subcomponente: campo de input estilizado
───────────────────────────────────────────── */
const Field = ({ id, label, type = "text", icon: Icon, value, onChange, placeholder, right }) => (
  <div className="login-field">
    <label htmlFor={id} className="login-label">{label}</label>
    <div className="login-input-wrap">
      <Icon size={16} className="login-input-icon" />
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="login-input"
        autoComplete="off"
      />
      {right}
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   Página principal
───────────────────────────────────────────── */
const Login = () => {
  const navigate = useNavigate();
  const { signIn, resetPassword, isAuthenticated, isLoadingSession, loading, error } = useAuth();

  // "login" | "forgot" | "forgot-sent"
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [animating, setAnimating] = useState(false);

  // Redireciona se já estiver autenticado
  useEffect(() => {
    if (!isLoadingSession && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoadingSession, navigate]);

  // Troca de view com animação
  const switchView = (next) => {
    setAnimating(true);
    setTimeout(() => {
      setView(next);
      setAnimating(false);
    }, 250);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Informe o e-mail");
    if (!password.trim()) return toast.error("Informe a senha");

    const ok = await signIn(email, password);
    if (ok) {
      toast.success("Bem-vindo! 👋");
      navigate("/", { replace: true });
    } else {
      toast.error("E-mail ou senha inválidos");
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Informe o e-mail");

    const ok = await resetPassword(email);
    if (ok) {
      switchView("forgot-sent");
    } else {
      toast.error(error || "Não foi possível enviar o e-mail");
    }
  };

  if (isLoadingSession) {
    return (
      <div className="login-page">
        <div className="login-orb login-orb--1" />
        <div className="login-orb login-orb--2" />
        <Loader2 size={40} className="text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="login-page">
      {/* Orbs decorativos de fundo */}
      <div className="login-orb login-orb--1" />
      <div className="login-orb login-orb--2" />
      <div className="login-orb login-orb--3" />

      {/* Card */}
      <div className={`login-card ${animating ? "login-card--exit" : "login-card--enter"}`}>

        {/* Logo / marca */}
        <div className="login-brand">
          <div className="login-brand-icon" style={{ background: 'linear-gradient(135deg, var(--color-primary), #34d399)' }}>
            <BrainCircuit size={24} color="white" />
          </div>
          <span className="login-brand-name" style={{ 
            fontSize: '1.8rem', 
            fontWeight: '300', 
            letterSpacing: '0.3em', 
            textTransform: 'uppercase',
            background: 'linear-gradient(to right, var(--color-primary), #34d399)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Orion</span>
        </div>

        {/* ── VIEW: LOGIN ── */}
        {view === "login" && (
          <>
            <div className="login-header">
              <h1 className="login-title">Bem-vindo de volta</h1>
              <p className="login-subtitle">Faça login para acessar o painel</p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              <Field
                id="login-email"
                label="E-mail"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
              />

              <Field
                id="login-password"
                label="Senha"
                type={showPass ? "text" : "password"}
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                right={
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="login-eye-btn"
                    aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />

              <button
                type="button"
                onClick={() => switchView("forgot")}
                className="login-forgot-link"
              >
                Esqueceu sua senha?
              </button>

              <button
                id="btn-login-submit"
                type="submit"
                disabled={loading}
                className="login-btn-primary"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>
          </>
        )}

        {/* ── VIEW: ESQUECI MINHA SENHA ── */}
        {view === "forgot" && (
          <>
            <button
              onClick={() => switchView("login")}
              className="login-back-btn"
            >
              <ArrowLeft size={16} />
              Voltar ao login
            </button>

            <div className="login-header">
              <h1 className="login-title">Recuperar senha</h1>
              <p className="login-subtitle">
                Informe seu e-mail e enviaremos um link para redefinir sua senha.
              </p>
            </div>

            <form onSubmit={handleReset} className="login-form">
              <Field
                id="forgot-email"
                label="E-mail cadastrado"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
              />

              <button
                id="btn-reset-submit"
                type="submit"
                disabled={loading}
                className="login-btn-primary"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? "Enviando..." : "Enviar link de recuperação"}
              </button>
            </form>
          </>
        )}

        {/* ── VIEW: E-MAIL ENVIADO ── */}
        {view === "forgot-sent" && (
          <div className="login-sent">
            <div className="login-sent-icon">
              <Mail size={32} />
            </div>
            <h1 className="login-title">E-mail enviado!</h1>
            <p className="login-subtitle">
              Verifique sua caixa de entrada em <strong className="text-primary">{email}</strong> e
              clique no link para redefinir sua senha.
            </p>
            <p className="login-sent-hint">
              Não recebeu? Verifique a pasta de spam ou tente novamente.
            </p>
            <button
              onClick={() => { setEmail(""); switchView("login"); }}
              className="login-btn-primary"
            >
              Voltar ao login
            </button>
          </div>
        )}
      </div>

      {/* Rodapé */}
      <p className="login-footer">
        © {new Date().getFullYear()} Orion · Todos os direitos reservados
      </p>
    </div>
  );
};

export default Login;
