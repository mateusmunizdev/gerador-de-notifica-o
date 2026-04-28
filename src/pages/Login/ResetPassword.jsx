import "../Login/login.css";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, BrainCircuit } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";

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

const ResetPassword = () => {
  const navigate = useNavigate();
  const { updatePassword, loading } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) return toast.error("Informe a nova senha");
    if (password.length < 6) return toast.error("A senha deve ter pelo menos 6 caracteres");
    if (password !== confirmPassword) return toast.error("As senhas não coincidem");

    const ok = await updatePassword(password);
    if (ok) {
      setIsSuccess(true);
      toast.success("Senha atualizada com sucesso!");
    } else {
      toast.error("Erro ao atualizar senha. Tente novamente.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-orb login-orb--1" />
      <div className="login-orb login-orb--2" />
      <div className="login-orb login-orb--3" />

      <div className="login-card login-card--enter">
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

        {isSuccess ? (
          <div className="login-sent">
            <div className="login-sent-icon" style={{ color: "var(--color-primary)" }}>
              <CheckCircle2 size={48} />
            </div>
            <h1 className="login-title">Senha Redefinida!</h1>
            <p className="login-subtitle">
              Sua senha foi atualizada com sucesso. Você já pode fazer login com as novas credenciais.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="login-btn-primary"
            >
              Ir para o Login
            </button>
          </div>
        ) : (
          <>
            <div className="login-header">
              <h1 className="login-title">Nova Senha</h1>
              <p className="login-subtitle">Crie uma nova senha para sua conta Orion</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <Field
                id="new-password"
                label="Nova Senha"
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
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />

              <Field
                id="confirm-password"
                label="Confirmar Nova Senha"
                type={showPass ? "text" : "password"}
                icon={Lock}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />

              <button
                type="submit"
                disabled={loading}
                className="login-btn-primary"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? "Atualizando..." : "Redefinir Senha"}
              </button>
            </form>
          </>
        )}
      </div>

      <p className="login-footer">
        © {new Date().getFullYear()} Orion · Todos os direitos reservados
      </p>
    </div>
  );
};

export default ResetPassword;
