import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCcw,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Maximize2,
  Minimize2,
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
      {/* ── BARRA SUPERIOR DE UTILIDADES (Legível e com relógio de NOC) ── */}
      <div className="bg-black/50 border-b border-white/10 px-3 sm:px-6 py-2 flex items-center justify-between text-xs sm:text-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            to="/notificacoes"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all text-xs sm:text-sm border border-white/10"
            title="Voltar para Gestão de N.P."
          >
            <ArrowLeft size={16} />
            <span className="font-semibold">Voltar</span>
          </Link>
          <span className="text-white/20">|</span>
          <span className="text-primary font-mono text-xs sm:text-sm tracking-wider font-bold">
            NOTIFICAÇÕES DE PARADA — PAINEL NOC
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Relógio Digital da Barra Superior */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/40 border border-white/10 text-white/80 font-mono text-xs sm:text-sm">
            <span className="text-primary font-bold">HORA:</span>
            <span>{dataReferencia.toLocaleTimeString("pt-BR")}</span>
          </div>

          <button
            onClick={() => carregarDados(false)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all cursor-pointer disabled:opacity-40 text-xs sm:text-sm font-mono border border-white/10"
            title="Sincronizar agora"
          >
            <RefreshCcw
              size={14}
              className={isRefreshing ? "animate-spin text-primary" : ""}
            />
            <span>Refresh</span>
            <span className="text-xs text-primary font-bold">30s</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all cursor-pointer border border-white/10"
            title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </div>

      {/* ── CONTEÚDO PRINCIPAL (DASHBOARD OTIMIZADO PARA TV) ── */}
      <main className="flex-1 p-3 sm:p-5 md:p-6 xl:p-8 2xl:p-10 flex flex-col gap-3 sm:gap-4 max-w-[1920px] mx-auto w-full">
        {/* ── CARD SUPERIOR: Total de Clientes Impactados (Alto contraste e tamanho visual para distância) ── */}
        <section className="relative rounded-2xl bg-[#0b101b]/90 border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-md py-3 sm:py-5 px-4 flex flex-col items-center justify-center">
          {/* Número Gigante Central */}
          <div
            className="font-black font-mono text-emerald-400 tabular-nums tracking-tight my-0.5"
            style={{
              fontSize: "clamp(56px, 6vw, 100px)",
              lineHeight: 1,
              textShadow: "0 0 40px rgba(16, 185, 129, 0.4)",
            }}
          >
            {isLoading ? "…" : totalClientes.toLocaleString("pt-BR")}
          </div>

          {/* Legenda Clientes Impactados */}
          <p
            className="text-white font-bold uppercase tracking-widest mt-1"
            style={{ fontSize: "clamp(16px, 1.3vw, 24px)" }}
          >
            clientes impactados
          </p>
        </section>

        {/* ── TABELA (Fundo claro, letras escuras de alto contraste, sem quebras de linha e letras grandes) ── */}
        <section className="w-full rounded-2xl overflow-hidden border border-[#234570] shadow-2xl bg-[#091a33]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-white/60">
              <Loader2 size={40} className="animate-spin text-primary" />
              <span className="text-base sm:text-lg font-mono">
                Carregando notificações de parada...
              </span>
            </div>
          ) : ativas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 sm:py-28 gap-4 bg-[#0a1b32]">
              <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30">
                <CheckCircle2 size={56} className="text-emerald-400" />
              </div>
              <p
                className="text-white font-black uppercase tracking-wider text-center"
                style={{ fontSize: "clamp(22px, 2.2vw, 40px)" }}
              >
                Nenhuma parada de rede ativa no momento
              </p>
              <p
                className="text-white/60 font-mono text-center"
                style={{ fontSize: "clamp(15px, 1.2vw, 22px)" }}
              >
                Todos os circuitos e serviços operando normalmente.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full custom-scrollbar">
              <table
                className="w-full border-collapse table-fixed"
                style={{ minWidth: "1280px" }}
              >
                {/* ── Cabeçalho Moderno e Legível à Distância ── */}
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
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-3.5 xl:py-4 px-4 whitespace-nowrap"
                      style={{
                        fontSize: "clamp(16px, 1.2vw, 26px)",
                        width: "39%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        <span>DESCRIÇÃO</span>
                        <span className="text-sm text-primary">▾</span>
                      </div>
                    </th>

                    {/* Parada */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-3.5 xl:py-4 px-3 whitespace-nowrap"
                      style={{
                        fontSize: "clamp(16px, 1.2vw, 26px)",
                        width: "17%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        <span>PARADA</span>
                        <span className="text-sm text-primary">▾</span>
                      </div>
                    </th>

                    {/* Status */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-3.5 xl:py-4 px-3 whitespace-nowrap"
                      style={{
                        fontSize: "clamp(16px, 1.2vw, 26px)",
                        width: "11%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        <span>STATUS</span>
                        <span className="text-sm text-primary">▾</span>
                      </div>
                    </th>

                    {/* Previsão */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider border-r border-white/10 select-none py-3.5 xl:py-4 px-3 whitespace-nowrap"
                      style={{
                        fontSize: "clamp(16px, 1.2vw, 26px)",
                        width: "17%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        <span>PREVISÃO</span>
                        <span className="text-sm text-primary">▾</span>
                      </div>
                    </th>

                    {/* Clientes Impactados */}
                    <th
                      className="text-center font-extrabold text-white tracking-wider select-none py-3.5 xl:py-4 px-3 whitespace-nowrap"
                      style={{
                        fontSize: "clamp(16px, 1.2vw, 26px)",
                        width: "16%",
                      }}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        <span>CLIENTES IMPACTADOS</span>
                        <span className="text-sm text-primary">▾</span>
                      </div>
                    </th>
                  </tr>
                </thead>

                {/* ── Linhas da Tabela (Sem quebra de linha, fonte aumentada e alto contraste para TV) ── */}
                <tbody className="bg-[#b8bfcd]">
                  {ativas.map((notif) => {
                    const status = calcularStatusPrazo(notif, dataReferencia);
                    const clientes = Number(notif.clientes_afetados) || 0;
                    const isExpirada = status.isExpirada;

                    return (
                      <tr
                        key={notif.id}
                        className="border-b-2 border-[#838c9e] hover:brightness-95 transition-colors"
                      >
                        {/* Descrição em Texto Escuro, Caixa Alta e Sem Quebra */}
                        <td
                          className="text-center font-extrabold text-[#0a1122] uppercase tracking-wide border-r-2 border-[#9ca3af]/60 px-4 py-3.5 sm:py-4 xl:py-5 whitespace-nowrap overflow-hidden text-ellipsis"
                          style={{
                            fontSize: "clamp(18px, 1.4vw, 30px)",
                            lineHeight: "1.2",
                          }}
                          title={notif.descricao}
                        >
                          <span className="block truncate">{notif.descricao || "—"}</span>
                        </td>

                        {/* Data e Hora de Parada - Monospace e Sem Quebra */}
                        <td
                          className="text-center font-bold text-[#0f172a] font-mono whitespace-nowrap border-r-2 border-[#9ca3af]/60 px-3 py-3.5 sm:py-4 xl:py-5"
                          style={{
                            fontSize: "clamp(16px, 1.25vw, 28px)",
                            letterSpacing: "0.02em",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.data_hora_parada)}
                        </td>

                        {/* Bloco de Status Sólido (Vermelho ou Verde Vivo) - Sem Quebra */}
                        <td
                          className={`text-center font-black uppercase whitespace-nowrap text-white border-r-2 border-[#9ca3af]/60 px-3 py-3.5 sm:py-4 xl:py-5 ${
                            isExpirada ? "bg-[#dc2626]" : "bg-[#16a34a]"
                          }`}
                          style={{
                            fontSize: "clamp(16px, 1.25vw, 28px)",
                            letterSpacing: "0.08em",
                            textShadow: "0 1px 3px rgba(0,0,0,0.4)",
                          }}
                        >
                          {isExpirada ? "EXPIRADO" : "NO PRAZO"}
                        </td>

                        {/* Data e Hora de Previsão - Monospace e Sem Quebra */}
                        <td
                          className="text-center font-bold text-[#0f172a] font-mono whitespace-nowrap border-r-2 border-[#9ca3af]/60 px-3 py-3.5 sm:py-4 xl:py-5"
                          style={{
                            fontSize: "clamp(16px, 1.25vw, 28px)",
                            letterSpacing: "0.02em",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.previsao_normalizacao)}
                        </td>

                        {/* Total de Clientes Impactados - Monospace Gigante e Sem Quebra */}
                        <td
                          className="text-center font-black text-[#0a1122] font-mono whitespace-nowrap px-3 py-3.5 sm:py-4 xl:py-5"
                          style={{
                            fontSize: "clamp(20px, 1.7vw, 38px)",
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
