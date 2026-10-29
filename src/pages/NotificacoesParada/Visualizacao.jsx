import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  RefreshCcw,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Maximize2,
  Minimize2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  AlertTriangle,
  Timer,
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

const COLUNAS_PADRAO = {
  descricao: 38,
  parada: 17,
  status: 12,
  previsao: 17,
  clientes: 16,
};

export default function VisualizacaoNP() {
  const [ativas, setAtivas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [dataReferencia, setDataReferencia] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [expandidoId, setExpandidoId] = useState(null);

  const toggleExpand = (id) => {
    setExpandidoId((prev) => (prev === id ? null : id));
  };

  // Modo de visualização: 'tabela' (padrão) ou 'cards' (cards compactos)
  const [modoVisualizacao, setModoVisualizacao] = useState(() => {
    try {
      const saved = localStorage.getItem("np_visualizacao_modo");
      if (saved === "cards" || saved === "tabela") return saved;
    } catch {}
    return "tabela";
  });

  const handleModoChange = (modo) => {
    setModoVisualizacao(modo);
    try {
      localStorage.setItem("np_visualizacao_modo", modo);
    } catch {}
  };

  const [cardsExpandidos, setCardsExpandidos] = useState({});

  const toggleCardExpand = (id) => {
    setCardsExpandidos((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Larguras das colunas em porcentagem (arrastáveis)
  const [colWidths, setColWidths] = useState(() => {
    try {
      const saved = localStorage.getItem("np_col_widths_v3");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.descricao === "number" &&
          typeof parsed.parada === "number" &&
          typeof parsed.status === "number" &&
          typeof parsed.previsao === "number" &&
          typeof parsed.clientes === "number"
        ) {
          return parsed;
        }
      }
    } catch { }
    return COLUNAS_PADRAO;
  });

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

  // Resetar larguras para o padrão
  const resetarLarguras = () => {
    setColWidths(COLUNAS_PADRAO);
    try {
      localStorage.removeItem("np_col_widths_v3");
    } catch { }
  };

  // Iniciar redimensionamento arrastando o separador da coluna
  const iniciarRedimensionamento = (colKey, e) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = colWidths[colKey] || COLUNAS_PADRAO[colKey];
    const tableElem = document.getElementById("tabela-np-tv");
    const totalWidth = tableElem ? tableElem.getBoundingClientRect().width : window.innerWidth;

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onMouseMove = (ev) => {
      const deltaX = ev.clientX - startX;
      const deltaPercent = (deltaX / totalWidth) * 100;
      const newWidth = Math.max(8, Math.min(65, Math.round((startWidth + deltaPercent) * 10) / 10));

      setColWidths((prev) => {
        const next = { ...prev, [colKey]: newWidth };
        try {
          localStorage.setItem("np_col_widths_v3", JSON.stringify(next));
        } catch { }
        return next;
      });
    };

    const onMouseUp = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#05070d] via-[#0b101b] to-[#04060a] text-white flex flex-col font-sans select-none w-full">
      {/* ── BARRA SUPERIOR DE UTILIDADES ── */}
      <div className="bg-black/40 border-b border-white/10 px-2 sm:px-4 py-1.5 flex items-center justify-between text-xs backdrop-blur-md w-full">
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
          <span className="text-primary font-mono text-[11px] sm:text-xs tracking-wider font-bold">
            NOTIFICAÇÕES DE PARADA
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Alternador de Modo: Tabela x Cards */}
          <div className="flex items-center p-0.5 bg-black/60 border border-white/15 rounded-xl">
            <button
              onClick={() => handleModoChange("tabela")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                modoVisualizacao === "tabela"
                  ? "bg-primary text-black shadow-md shadow-primary/20"
                  : "text-white/60 hover:text-white"
              }`}
              title="Visualizar em Tabela"
            >
              <List size={13} />
              <span>Tabela</span>
            </button>
            <button
              onClick={() => handleModoChange("cards")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                modoVisualizacao === "cards"
                  ? "bg-primary text-black shadow-md shadow-primary/20"
                  : "text-white/60 hover:text-white"
              }`}
              title="Visualizar em Cards Compactos"
            >
              <LayoutGrid size={13} />
              <span>Cards</span>
            </button>
          </div>

          {/* Botão Resetar Larguras (apenas no modo tabela) */}
          {modoVisualizacao === "tabela" && (
            <button
              onClick={resetarLarguras}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all text-[11px] border border-white/10 cursor-pointer"
              title="Restaurar tamanho padrão das colunas"
            >
              <RotateCcw size={11} />
              <span className="hidden xl:inline">Resetar Colunas</span>
            </button>
          )}

          {/* Relógio em Tempo Real */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-white/90 font-mono text-xs">
            <span className="text-primary font-bold">HORA:</span>
            <span className="font-bold">{dataReferencia.toLocaleTimeString("pt-BR")}</span>
          </div>

          {/* Refresh Manual */}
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

          {/* Tela Cheia */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer border border-white/10"
            title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* ── CONTEÚDO PRINCIPAL (100% DA LARGURA DA TELA) ── */}
      <main className="flex-1 px-2 sm:px-4 py-2 sm:py-3 flex flex-col gap-2.5 w-full">
        {/* ── CARD SUPERIOR: Total de Clientes Impactados ── */}
        <section className="relative rounded-2xl bg-[#0b101b]/80 border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-md py-2.5 sm:py-3 px-4 flex flex-col items-center justify-center w-full">
          <div
            className="font-semibold font-mono text-emerald-500 tabular-nums tracking-tight my-0.5 leading-none"
            style={{
              fontSize: "clamp(48px, 5.5vw, 84px)",
              textShadow: "0 0 35px rgba(0, 206, 209, 0.35)",
            }}
          >
            {isLoading ? "…" : totalClientes.toLocaleString("pt-BR")}
          </div>

          <p
            className="text-white font-semibold uppercase tracking-widest mt-0.5"
            style={{ fontSize: "clamp(12px, 1vw, 18px)" }}
          >
            clientes impactados
          </p>
        </section>

        {/* ── VISUALIZAÇÃO: LOADING, VAZIO, CARDS OU TABELA ── */}
        {isLoading ? (
          <section className="w-full rounded-2xl overflow-hidden border border-[#234570] shadow-2xl bg-[#091a33]">
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 gap-3 text-white/50">
              <Loader2 size={32} className="animate-spin text-primary" />
              <span className="text-xs sm:text-sm xl:text-base font-mono">
                Carregando notificações de parada...
              </span>
            </div>
          </section>
        ) : ativas.length === 0 ? (
          <section className="w-full rounded-2xl overflow-hidden border border-[#234570] shadow-2xl bg-[#0a1b32]">
            <div className="flex flex-col items-center justify-center py-14 sm:py-20 gap-3 bg-[#0a1b32] w-full">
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
          </section>
        ) : modoVisualizacao === "cards" ? (
          /* ── GRID DE CARDS COM FUNDO VERDE / VERMELHO E ALTO CONTRASTE ── */
          <section className="w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4 w-full">
              {ativas.map((notif) => {
                const status = calcularStatusPrazo(notif, dataReferencia);
                const clientes = Number(notif.clientes_afetados) || 0;
                const isExpirada = status.isExpirada;
                const isCardExpandido = Boolean(cardsExpandidos[notif.id]);

                return (
                  <div
                    key={notif.id}
                    className={`rounded-2xl border-2 transition-all duration-200 flex flex-col justify-between p-3.5 sm:p-4 shadow-xl ${
                      isExpirada
                        ? "bg-[#8b1515] border-red-400/90 text-white shadow-red-950/40"
                        : "bg-[#145a32] border-emerald-400/90 text-white shadow-emerald-950/40"
                    }`}
                  >
                    {/* Topo do Card: Número da NP + Badge de Prazo/Expirado + Setinha */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs sm:text-sm font-bold px-2 py-0.5 rounded-lg bg-black/40 text-white border border-white/20 shrink-0">
                          NP #{notif.numero || String(notif.id).slice(0, 5)}
                        </span>
                        <span
                          className={`font-black text-xs sm:text-sm px-2.5 py-0.5 rounded-lg uppercase tracking-wider shrink-0 shadow-sm ${
                            isExpirada
                              ? "bg-white text-red-900"
                              : "bg-white text-emerald-900"
                          }`}
                        >
                          {isExpirada ? "EXPIRADO" : "NO PRAZO"}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleCardExpand(notif.id)}
                        className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white border border-white/20 transition-all cursor-pointer shrink-0"
                        title={isCardExpandido ? "Recolher detalhes" : "Ver card detalhado"}
                      >
                        {isCardExpandido ? (
                          <ChevronUp size={18} strokeWidth={2.5} />
                        ) : (
                          <ChevronDown size={18} strokeWidth={2.5} />
                        )}
                      </button>
                    </div>

                    {/* Descrição em Linha Única (Sem quebrar linhas) */}
                    <div className="mt-3 min-w-0">
                      <p
                        title={notif.descricao}
                        className={`text-sm sm:text-base font-bold text-white tracking-wide leading-snug ${
                          isCardExpandido ? "whitespace-normal break-words" : "truncate"
                        }`}
                      >
                        {notif.descricao || "Sem descrição"}
                      </p>
                    </div>

                    {/* Conteúdo Detalhado (Descendo para baixo ao clicar na setinha) */}
                    {isCardExpandido && (
                      <div className="mt-3.5 pt-3 border-t border-white/20 flex flex-col gap-2.5 text-xs sm:text-sm bg-black/25 -mx-3.5 -mb-3.5 p-3.5 rounded-b-xl border-x-0 border-b-0">
                        {notif.motivos_parada?.nome && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] sm:text-xs text-white/70 uppercase font-mono font-bold">
                              Motivo:
                            </span>
                            <span className="text-white font-semibold truncate text-right">
                              {notif.motivos_parada.nome}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] sm:text-xs text-white/70 uppercase font-mono font-bold">
                            Início:
                          </span>
                          <span className="text-white font-mono text-xs sm:text-sm font-semibold">
                            {formatarDataHoraCompleta(notif.data_hora_parada)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] sm:text-xs text-white/70 uppercase font-mono font-bold">
                            Previsão:
                          </span>
                          <span className="text-white font-mono text-xs sm:text-sm font-semibold">
                            {formatarDataHoraCompleta(notif.previsao_normalizacao)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] sm:text-xs text-white/70 uppercase font-mono font-bold">
                            Clientes:
                          </span>
                          <span className="font-mono font-black text-sm sm:text-base text-white">
                            {clientes.toLocaleString("pt-BR")}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/15">
                          <span className="text-[11px] sm:text-xs text-white/70 uppercase font-mono font-bold">
                            Tempo:
                          </span>
                          <span className="font-mono text-xs sm:text-sm font-black text-white bg-black/40 px-2 py-0.5 rounded border border-white/20">
                            {status.tempoTexto}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          /* ── TABELA NOC (COLUNAS ARRASTÁVEIS, FONTE AUMENTADA E ALTO CONTRASTE) ── */
          <section className="w-full rounded-2xl overflow-hidden border border-[#234570] shadow-2xl bg-[#091a33]">
            <div className="overflow-x-auto w-full custom-scrollbar">
              <table id="tabela-np-tv" className="w-full border-collapse">
                <colgroup>
                  <col style={{ width: `${colWidths.descricao || 44}%` }} />
                  <col style={{ width: `${colWidths.parada || 15}%` }} />
                  <col style={{ width: `${colWidths.status || 13}%` }} />
                  <col style={{ width: `${colWidths.previsao || 17}%` }} />
                  <col style={{ width: `${colWidths.clientes || 11}%` }} />
                  <col style={{ width: `${colWidths.impactados || 0.5}%` }} />

                </colgroup>

                {/* ── Cabeçalho com Separadores Arrastáveis ── */}
                <thead>
                  <tr
                    className="border-b-2 border-primary/40 text-slate-100"
                    style={{
                      background:
                        "linear-gradient(90deg, #0d172b 0%, #172947 50%, #0d172b 100%)",
                    }}
                  >
                    {/* Descrição - Arrastável */}
                    <th className="relative text-center font-bold text-white tracking-wider border-r border-white/10 select-none py-1.5 xl:py-2.5 px-2 sm:px-3">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span style={{ fontSize: "clamp(14px, 1.1vw, 20px)" }}>DESCRIÇÃO</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                      <div
                        onMouseDown={(e) => iniciarRedimensionamento("descricao", e)}
                        className="absolute right-0 top-0 bottom-0 w-3.5 cursor-col-resize hover:bg-primary/50 active:bg-primary z-20 flex items-center justify-center select-none"
                        title="Clique e arraste para redimensionar"
                      >
                        <div className="w-[2px] h-3/5 bg-white/30 hover:bg-primary transition-colors" />
                      </div>
                    </th>

                    {/* Parada - Arrastável */}
                    <th className="relative text-center font-bold text-white tracking-wider border-r border-white/10 select-none py-1.5 xl:py-2.5 px-2 sm:px-3">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span style={{ fontSize: "clamp(14px, 1.1vw, 20px)" }}>PARADA</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                      <div
                        onMouseDown={(e) => iniciarRedimensionamento("parada", e)}
                        className="absolute right-0 top-0 bottom-0 w-3.5 cursor-col-resize hover:bg-primary/50 active:bg-primary z-20 flex items-center justify-center select-none"
                        title="Clique e arraste para redimensionar"
                      >
                        <div className="w-[2px] h-3/5 bg-white/30 hover:bg-primary transition-colors" />
                      </div>
                    </th>

                    {/* Status - Arrastável */}
                    <th className="relative text-center font-bold text-white tracking-wider border-r border-white/10 select-none py-1.5 xl:py-2.5 px-2 sm:px-3">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span style={{ fontSize: "clamp(14px, 1.1vw, 20px)" }}>STATUS</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                      <div
                        onMouseDown={(e) => iniciarRedimensionamento("status", e)}
                        className="absolute right-0 top-0 bottom-0 w-3.5 cursor-col-resize hover:bg-primary/50 active:bg-primary z-20 flex items-center justify-center select-none"
                        title="Clique e arraste para redimensionar"
                      >
                        <div className="w-[2px] h-3/5 bg-white/30 hover:bg-primary transition-colors" />
                      </div>
                    </th>

                    {/* Previsão - Arrastável */}
                    <th className="relative text-center font-bold text-white tracking-wider border-r border-white/10 select-none py-1.5 xl:py-2.5 px-2 sm:px-3">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span style={{ fontSize: "clamp(14px, 1.1vw, 20px)" }}>PREVISÃO</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                      <div
                        onMouseDown={(e) => iniciarRedimensionamento("previsao", e)}
                        className="absolute right-0 top-0 bottom-0 w-3.5 cursor-col-resize hover:bg-primary/50 active:bg-primary z-20 flex items-center justify-center select-none"
                        title="Clique e arraste para redimensionar"
                      >
                        <div className="w-[2px] h-3/5 bg-white/30 hover:bg-primary transition-colors" />
                      </div>
                    </th>

                    {/* Clientes Impactados */}



                    <th className="relative text-center font-bold text-white tracking-wider select-none py-1.5 xl:py-2.5 px-2 sm:px-3">
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <span style={{ fontSize: "clamp(14px, 1.1vw, 20px)" }}>IMPACTADOS</span>
                        <span className="text-[10px] sm:text-xs text-primary">▾</span>
                      </div>
                      <div
                        onMouseDown={(e) => iniciarRedimensionamento("previsao", e)}
                        className="absolute right-0 top-0 bottom-0 w-3.5 cursor-col-resize hover:bg-primary/50 active:bg-primary z-20 flex items-center justify-center select-none"
                        title="Clique e arraste para redimensionar"
                      >
                        <div className="w-[2px] h-3/5 bg-white/30 hover:bg-primary transition-colors" />
                      </div>
                    </th>
                  </tr>
                </thead>

                {/* ── Linhas da Tabela (Fundo Claro com Letras Escuras e Alto Contraste) ── */}
                <tbody className="bg-[#b8bfcd]">
                  {ativas.map((notif) => {
                    const status = calcularStatusPrazo(notif, dataReferencia);
                    const clientes = Number(notif.clientes_afetados) || 0;
                    const isExpirada = status.isExpirada;
                    const isExpandido = expandidoId === notif.id;

                    return (
                      <tr
                        key={notif.id}
                        className="border-b border-[#9ca3af] hover:brightness-95 transition-colors"
                      >
                        {/* Descrição em Texto Escuro e Caixa Alta com Expansor */}
                        <td
                          className="text-left font-semibold text-[#0f172a] uppercase tracking-tight border-r border-[#9ca3af]/60 px-2 sm:px-3 py-1.5 sm:py-2.5 max-w-0"
                          style={{
                            fontSize: "clamp(15px, 1.2vw, 20px)",
                            lineHeight: "1.2",
                          }}
                        >
                          <div className="flex items-center justify-between gap-1.5 w-full">
                            <span
                              title={notif.descricao}
                              className={`leading-snug ${!isExpandido
                                ? "truncate block"
                                : "whitespace-normal break-words block"
                                }`}
                            >
                              {notif.descricao || "—"}
                            </span>
                            {notif.descricao && notif.descricao.length > 25 && (
                              <button
                                onClick={() => toggleExpand(notif.id)}
                                className="p-1 rounded text-primary hover:text-primary/70 hover:bg-black/10 shrink-0 cursor-pointer transition-colors"
                                title={isExpandido ? "Recolher texto" : "Expandir texto completo"}
                              >
                                {isExpandido ? (
                                  <ChevronUp size={16} strokeWidth={2.5} />
                                ) : (
                                  <ChevronDown size={16} strokeWidth={2.5} />
                                )}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Data e Hora de Parada */}
                        <td
                          className="text-center font-semibold text-[#1e293b] font-mono whitespace-nowrap border-r border-[#9ca3af]/60 px-2 sm:px-3 py-2 sm:py-3 xl:py-3.5"
                          style={{
                            fontSize: "clamp(14px, 1.1vw, 20px)",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.data_hora_parada)}
                        </td>

                        {/* Bloco de Status Sólido (Verde Vivo ou Vermelho Vivo) */}
                        <td
                          className={`text-center font-bold uppercase whitespace-nowrap text-white border-r border-[#9ca3af]/60 px-2 sm:px-3 py-2 sm:py-3 xl:py-3.5 ${isExpirada ? "bg-[#ef4444]" : "bg-[#22c55e]"
                            }`}
                          style={{
                            fontSize: "clamp(14px, 1.1vw, 20px)",
                            letterSpacing: "0.06em",
                          }}
                        >
                          {isExpirada ? "EXPIRADO" : "NO PRAZO"}
                        </td>

                        {/* Data e Hora de Previsão */}
                        <td
                          className="text-center font-semibold text-[#1e293b] font-mono whitespace-nowrap border-r border-[#9ca3af]/60 px-2 sm:px-3 py-2 sm:py-3 xl:py-3.5"
                          style={{
                            fontSize: "clamp(14px, 1.1vw, 20px)",
                          }}
                        >
                          {formatarDataHoraCompleta(notif.previsao_normalizacao)}
                        </td>

                        {/* Total de Clientes Impactados */}
                        <td
                          className="text-center font-bold text-[#0f172a] font-mono px-2 sm:px-3 py-2 sm:py-3 xl:py-3.5 whitespace-nowrap"
                          style={{
                            fontSize: "clamp(18px, 1.4vw, 28px)",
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
          </section>
        )}
      </main>
    </div>
  );
}
