import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCcw,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Radio,
  AlertTriangle,
  Timer,
  Users,
} from "lucide-react";
import { buscarNotificacoesAtivas } from "../../services/notificacoesParadaService";
import { calcularStatusPrazo } from "../../utils/notificacoesUtils";

/**
 * Formata data no formato: DD/MM/YYYY HH:mm:ss
 */
function formatarDataHoraCompleta(isoString) {
  if (!isoString) return "—";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "—";
    const pad = (n) => String(n).padStart(2, "0");
    const dia = pad(d.getDate());
    const mes = pad(d.getMonth() + 1);
    const ano = d.getFullYear();
    const hora = pad(d.getHours());
    const min = pad(d.getMinutes());
    const seg = pad(d.getSeconds());
    return `${dia}/${mes}/${ano} ${hora}:${min}:${seg}`;
  } catch {
    return "—";
  }
}

export default function VisualizacaoNP() {
  const [ativas, setAtivas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [dataReferencia, setDataReferencia] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Relógio ao vivo a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setDataReferencia(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const carregarDados = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const data = await buscarNotificacoesAtivas();
      setAtivas(data || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Erro ao carregar N.P.:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // Atualização periódica automática a cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => carregarDados(true), 30000);
    return () => clearInterval(interval);
  }, [carregarDados]);

  // Total de clientes impactados (número central)
  const totalClientes = useMemo(
    () => ativas.reduce((acc, n) => acc + (Number(n.clientes_afetados) || 0), 0),
    [ativas]
  );

  // Controle de Tela Cheia
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#05070d] via-[#0b101b] to-[#04060a] text-white flex flex-col font-sans select-none">
      {/* ── BARRA SUPERIOR DE UTILIDADES (Discreta, moderna) ── */}
      <div className="bg-black/40 border-b border-white/10 px-2 sm:px-6 py-1 flex items-center justify-between text-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            to="/notificacoes"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all text-[11px] sm:text-xs border border-white/10"
            title="Voltar para Gestão de N.P."
          >
            <ArrowLeft size={13} />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
          <span className="text-white/20 hidden sm:inline">|</span>
          <span className="text-primary font-mono text-[11px] sm:text-xs tracking-wider">
            NOTIFICAÇÕES DE PARADA
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => carregarDados(false)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer disabled:opacity-40 text-[11px] sm:text-xs font-mono border border-white/10"
            title="Sincronizar agora"
          >
            <RefreshCcw
              size={12}
              className={isRefreshing ? "animate-spin text-primary" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
            <span className="text-[10px] text-primary font-bold">30s</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer border border-white/10"
            title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* ── CONTEÚDO PRINCIPAL (DASHBOARD) ── */}
      <main className="flex-1 p-2 sm:p-5 md:p-4 xl:p-8 2xl:p-10 flex flex-col gap-2 max-w-[1920px] mx-auto w-full">
        {/* ── CARD SUPERIOR: Cores Modernas (Dark Glass + Primary Cyan + Letras Brancas) ── */}
        <section className="relative rounded-2xl bg-[#0b101b]/80 border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-md p-2 sm:p-4 md:p-4 xl:p-6 flex flex-col items-center justify-center">




          {/* Linha Central: Ícone Moderno + Divisor + Título Branco */}


          {/* Número Gigante Central (Total de Clientes Afetados) */}
          <div
            className="font-black font-mono text-emerald-500 tabular-nums tracking-tight my-1"
            style={{
              fontSize: "clamp(34px, 8.5vw, 50px)",
              lineHeight: 1,
              textShadow: "0 0 35px rgba(0, 206, 209, 0.35)",
            }}
          >
            {isLoading ? "…" : totalClientes.toLocaleString("pt-BR")}
          </div>

          {/* Legenda Clientes Impactados */}
          <p
            className="text-white font-semibold uppercase tracking-widest mt-1"
            style={{ fontSize: "clamp(10px, 0.9vw, 14px)" }}
          >
            clientes impactados
          </p>
        </section>



        {/* ── TABELA (Fundo mais claro, letras escuras de alto contraste e altura compacta) ── */}
        <section className="w-full rounded-2xl overflow-hidden border border-[#234570] shadow-2xl bg-[#091a33]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 gap-3 text-white/50">
              <Loader2 size={32} className="animate-spin text-primary" />
              <span className="text-xs sm:text-sm xl:text-base font-mono">
                Carregando notificações de parada...
              </span>
            </div>
          ) : ativas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 sm:py-20 gap-3 bg-[#0a1b32]">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 size={40} className="text-emerald-400" />
              </div>
              <p
                className="text-white font-bold uppercase tracking-wider"
                style={{ fontSize: "clamp(14px, 1.6vw, 24px)" }}
              >
                Nenhuma parada de rede ativa no momento
              </p>
              <p className="text-white/40 text-xs sm:text-sm font-mono">
                Todos os circuitos e serviços operando normalmente.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse" style={{ minWidth: "750px" }}>
                {/* ── Cabeçalho Moderno (Dark Slate / Tech NOC) ── */}
                <thead>
                  <tr
                    className="border-b-2 border-primary/40 text-slate-100"
                    style={{
                      background:
                        "linear-gradient(90deg, #0d172b 0%, #172947 50%, #0d172b 100%)",
                    }}
                  >
                    {/* Descrição */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-2.5 xl:py-3 px-3 sm:px-4"
                      style={{
                        fontSize: "clamp(11px, 0.95vw, 15px)",
                        width: "42%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span>DESCRIÇÃO</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                    </th>

                    {/* Parada */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-2.5 xl:py-3 px-2 sm:px-3"
                      style={{
                        fontSize: "clamp(11px, 0.95vw, 15px)",
                        width: "16%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span>PARADA</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                    </th>

                    {/* Status */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-2.5 xl:py-3 px-2 sm:px-3"
                      style={{
                        fontSize: "clamp(11px, 0.95vw, 15px)",
                        width: "12%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span>STATUS</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                    </th>

                    {/* Previsão */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-2.5 xl:py-3 px-2 sm:px-3"
                      style={{
                        fontSize: "clamp(11px, 0.95vw, 15px)",
                        width: "16%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span>PREVISÃO</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                    </th>

                    {/* Clientes Impactados */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider select-none py-2.5 xl:py-3 px-2 sm:px-3"
                      style={{
                        fontSize: "clamp(11px, 0.95vw, 15px)",
                        width: "14%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span>CLIENTES IMPACTADOS</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                    </th>
                  </tr>
                </thead>

                {/* ── Linhas da Tabela (Fundo Claro com Letras Escuras e Altura Reduzida) ── */}
                <tbody className="bg-[#b8bfcd]">
                  {ativas.map((notif) => {
                    const status = calcularStatusPrazo(notif, dataReferencia);
                    const clientes = Number(notif.clientes_afetados) || 0;
                    const isExpirada = status.isExpirada;

                    return (
                      <tr
                        key={notif.id}
                        className="border-b border-[#9ca3af] hover:brightness-95 transition-colors"
                      >
                        {/* Descrição em Texto Escuro e Caixa Alta */}
                        <td
                          className="text-center font-bold text-[#0f172a] uppercase tracking-wide border-r border-[#9ca3af]/60 px-3 py-1.5 sm:py-2 xl:py-2.5"
                          style={{
                            fontSize: "clamp(11px, 0.95vw, 16px)",
                            lineHeight: "1.25",
                          }}
                        >
                          {notif.descricao || "—"}
                        </td>

                        {/* Data e Hora de Parada em Texto Escuro */}
                        <td
                          className="text-center font-semibold text-[#1e293b] font-mono whitespace-nowrap border-r border-[#9ca3af]/60 px-2 py-1.5 sm:py-2 xl:py-2.5"
                          style={{
                            fontSize: "clamp(10px, 0.85vw, 14px)",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.data_hora_parada)}
                        </td>

                        {/* Bloco de Status Sólido (Verde Vivo ou Vermelho Vivo com Letras Brancas) */}
                        <td
                          className={`text-center font-extrabold uppercase whitespace-nowrap text-white border-r border-[#9ca3af]/60 px-2 py-1.5 sm:py-2 xl:py-2.5 ${isExpirada ? "bg-[#ef4444]" : "bg-[#22c55e]"
                            }`}
                          style={{
                            fontSize: "clamp(10px, 0.88vw, 15px)",
                            letterSpacing: "0.06em",
                          }}
                        >
                          {isExpirada ? "EXPIRADO" : "NO PRAZO"}
                        </td>

                        {/* Data e Hora de Previsão em Texto Escuro */}
                        <td
                          className="text-center font-semibold text-[#1e293b] font-mono whitespace-nowrap border-r border-[#9ca3af]/60 px-2 py-1.5 sm:py-2 xl:py-2.5"
                          style={{
                            fontSize: "clamp(10px, 0.85vw, 14px)",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.previsao_normalizacao)}
                        </td>

                        {/* Total de Clientes Impactados em Texto Escuro */}
                        <td
                          className="text-center font-bold text-[#0f172a] font-mono px-2 py-1.5 sm:py-2 xl:py-2.5"
                          style={{
                            fontSize: "clamp(12px, 1.05vw, 18px)",
                          }}
                        >
                          {clientes.toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
