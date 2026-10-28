import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Radio,
  Plus,
  RefreshCcw,
  Clock,
  Search,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Filter,
  ShieldAlert,
  List,
  LayoutGrid,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/useAuth";
import {
  buscarMotivosAtivos,
  buscarNotificacoesAtivas,
  buscarNotificacoesEncerradas,
} from "../../services/notificacoesParadaService";
import { calcularStatusPrazo } from "../../utils/notificacoesUtils";

import StatsCards from "../../components/NotificacoesParada/StatsCards";
import CardNotificacao from "../../components/NotificacoesParada/CardNotificacao";
import ListaNotificacoes from "../../components/NotificacoesParada/ListaNotificacoes";
import NovaNotificacaoModal from "../../components/NotificacoesParada/NovaNotificacaoModal";
import EditarNotificacaoModal from "../../components/NotificacoesParada/EditarNotificacaoModal";
import AtualizarPrevisaoModal from "../../components/NotificacoesParada/AtualizarPrevisaoModal";
import HistoricoPrevisoesModal from "../../components/NotificacoesParada/HistoricoPrevisoesModal";
import EncerrarModal from "../../components/NotificacoesParada/EncerrarModal";

export default function NotificacoesParada() {
  const { session } = useAuth();
  const usuarioId = session?.user?.id || null;

  // Estados principais
  const [abaAtiva, setAbaAtiva] = useState("ativas"); // 'ativas' | 'encerradas'
  const [modoVisualizacao, setModoVisualizacao] = useState("lista"); // 'lista' (default) | 'cards'
  const [ativas, setAtivas] = useState([]);
  const [encerradas, setEncerradas] = useState([]);
  const [motivos, setMotivos] = useState([]);

  // Loadings e refresh
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30s padrão para NOC

  // Filtros de busca
  const [busca, setBusca] = useState("");
  const [filtroStatusAtivas, setFiltroStatusAtivas] = useState("todas"); // 'todas' | 'no_prazo' | 'expiradas'
  const [filtroMotivo, setFiltroMotivo] = useState("");

  // Relógio interno da aplicação para cálculo de prazos em tempo real a cada segundo
  const [dataReferencia, setDataReferencia] = useState(new Date());

  // Estados dos Modais
  const [isNovoModalOpen, setIsNovoModalOpen] = useState(false);
  const [modalEditarTarget, setModalEditarTarget] = useState(null);
  const [modalProrrogarTarget, setModalProrrogarTarget] = useState(null);
  const [modalHistoricoTarget, setModalHistoricoTarget] = useState(null);
  const [modalEncerrarTarget, setModalEncerrarTarget] = useState(null);

  // Relógio constante para atualizar contagem regressiva e status dos cards a cada 1s
  useEffect(() => {
    const timer = setInterval(() => {
      setDataReferencia(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Carregar motivos iniciais
  useEffect(() => {
    async function carregarMotivos() {
      try {
        const data = await buscarMotivosAtivos();
        setMotivos(data);
      } catch (err) {
        console.error("Falha ao carregar motivos:", err);
      }
    }
    carregarMotivos();
  }, []);

  // Função central de carregamento de dados do Supabase
  const carregarDados = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const [resAtivas, resEncerradas] = await Promise.all([
        buscarNotificacoesAtivas(),
        buscarNotificacoesEncerradas(),
      ]);

      setAtivas(resAtivas);
      setEncerradas(resEncerradas);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Erro ao sincronizar notificações de parada:", err);
      if (!isSilent) {
        toast.error("Erro ao buscar dados no Supabase. Verifique a conexão.");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Efeito inicial
  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // Intervalo de auto-refresh no Supabase
  useEffect(() => {
    if (refreshInterval === 0) return;
    const interval = setInterval(() => {
      carregarDados(true);
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval, carregarDados]);

  // Contadores para os KPIs
  const contadores = useMemo(() => {
    let noPrazo = 0;
    let expiradas = 0;
    let totalClientesImpactados = 0;

    ativas.forEach((notif) => {
      const { isExpirada } = calcularStatusPrazo(notif, dataReferencia);
      if (isExpirada) {
        expiradas++;
      } else {
        noPrazo++;
      }
      totalClientesImpactados += Number(notif.clientes_afetados) || 0;
    });

    return {
      totalAtivas: ativas.length,
      totalClientesImpactados,
      noPrazo,
      expiradas,
      totalEncerradas: encerradas.length,
    };
  }, [ativas, encerradas, dataReferencia]);

  // Lista filtrada
  const listaFiltrada = useMemo(() => {
    const listaBase = abaAtiva === "ativas" ? ativas : encerradas;

    return listaBase.filter((notif) => {
      // 1. Filtro por texto de busca (número, descrição, motivo)
      if (busca.trim()) {
        const termo = busca.toLowerCase();
        const numMatch = String(notif.numero || "").includes(termo);
        const descMatch = (notif.descricao || "").toLowerCase().includes(termo);
        const motivoMatch = (notif.motivos_parada?.nome || "").toLowerCase().includes(termo);

        if (!numMatch && !descMatch && !motivoMatch) {
          return false;
        }
      }

      // 2. Filtro por motivo selecionado
      if (filtroMotivo && notif.motivo_id !== filtroMotivo) {
        return false;
      }

      // 3. Filtro por status de prazo nas ativas
      if (abaAtiva === "ativas" && filtroStatusAtivas !== "todas") {
        const { isExpirada } = calcularStatusPrazo(notif, dataReferencia);
        if (filtroStatusAtivas === "expiradas" && !isExpirada) return false;
        if (filtroStatusAtivas === "no_prazo" && isExpirada) return false;
      }

      return true;
    });
  }, [abaAtiva, ativas, encerradas, busca, filtroMotivo, filtroStatusAtivas, dataReferencia]);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#05070d] via-[#0b101b] to-[#04060a] p-4 sm:p-6 xl:p-8 2xl:p-12 text-white">
      {/* Top Header */}
      <div className="fade-in w-full flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-white/10 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-3 xl:gap-5">
            <div className="p-2.5 xl:p-3.5 rounded-xl bg-primary/20 text-primary border border-primary/30 shadow-[0_0_15px_rgba(0,206,209,0.2)]">
              <Radio size={26} className="animate-pulse xl:w-8 xl:h-8" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl xl:text-4xl 2xl:text-5xl font-extrabold tracking-tight text-white flex items-center gap-2">
                Notificações de Parada <span className="text-primary font-mono">(N.P.)</span>
              </h1>
              <p className="text-xs sm:text-sm xl:text-base text-white/50">
                Acompanhamento e gestão de interrupções de serviços do provedor
              </p>
            </div>
          </div>
        </div>

        {/* Controles da Direita */}
        <div className="flex items-center gap-2.5 w-full md:w-auto xl:gap-4 flex-wrap">
          {/* Seletor de Intervalo de Refresh */}
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl px-3 py-2 xl:px-4 xl:py-2.5 text-xs xl:text-sm">
            <Clock size={14} className="text-primary xl:w-4 xl:h-4" />
            <span className="text-white/40 hidden sm:inline">Sync:</span>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="bg-transparent text-white text-xs xl:text-sm focus:outline-none cursor-pointer pr-1"
              title="Intervalo de sincronização automática com o Supabase"
            >
              <option value={0} className="bg-[#0b101b]">Manual</option>
              <option value={10000} className="bg-[#0b101b]">10s</option>
              <option value={30000} className="bg-[#0b101b]">30s</option>
              <option value={60000} className="bg-[#0b101b]">1 min</option>
              <option value={300000} className="bg-[#0b101b]">5 min</option>
            </select>
          </div>

          {/* Botão de Refresh Manual */}
          <button
            onClick={() => carregarDados(false)}
            disabled={isRefreshing}
            className="flex items-center justify-center p-2.5 xl:p-3 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-all cursor-pointer group disabled:opacity-50"
            title={`Sincronizar agora (Última: ${lastUpdated.toLocaleTimeString()})`}
          >
            <RefreshCcw
              size={17}
              className={`text-primary transition-transform ${
                isRefreshing ? "animate-spin" : "group-hover:rotate-180"
              }`}
            />
          </button>

          <div className="h-7 w-[1px] bg-white/10 mx-1 hidden sm:block" />

          {/* Botão Nova Notificação */}
          <button
            onClick={() => setIsNovoModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/80 text-white px-4 xl:px-6 py-2.5 xl:py-3 rounded-xl font-bold text-sm xl:text-base transition-all shadow-lg shadow-primary/25 cursor-pointer hover:shadow-primary/40 active:scale-95"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Nova Parada (N.P.)</span>
          </button>
        </div>
      </div>

      {/* Cards de Métricas / KPIs */}
      <StatsCards
        totalAtivas={contadores.totalAtivas}
        totalClientesImpactados={contadores.totalClientesImpactados}
        noPrazo={contadores.noPrazo}
        expiradas={contadores.expiradas}
        totalEncerradas={contadores.totalEncerradas}
        filtroAtivas={filtroStatusAtivas}
        onSelectFiltroAtivas={(tipo) => {
          setAbaAtiva("ativas");
          setFiltroStatusAtivas(tipo);
        }}
        abaAtiva={abaAtiva}
      />

      {/* Barra de Abas e Filtros */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6 bg-[#0b101b]/60 p-2.5 xl:p-3.5 rounded-2xl border border-white/10">
        {/* Abas */}
        <div className="flex items-center gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
          <button
            onClick={() => setAbaAtiva("ativas")}
            className={`flex items-center gap-2 px-4 xl:px-5 py-2 xl:py-2.5 rounded-lg text-xs sm:text-sm xl:text-base font-semibold transition-all cursor-pointer ${
              abaAtiva === "ativas"
                ? "bg-primary text-white shadow-md shadow-primary/20"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Radio size={15} />
            <span>Paradas Ativas</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[11px] xl:text-xs font-mono ${
                abaAtiva === "ativas"
                  ? "bg-black/30 text-white"
                  : "bg-white/10 text-white/70"
              }`}
            >
              {contadores.totalAtivas}
            </span>
          </button>

          <button
            onClick={() => setAbaAtiva("encerradas")}
            className={`flex items-center gap-2 px-4 xl:px-5 py-2 xl:py-2.5 rounded-lg text-xs sm:text-sm xl:text-base font-semibold transition-all cursor-pointer ${
              abaAtiva === "encerradas"
                ? "bg-slate-700 text-white shadow-md"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <CheckCircle2 size={15} />
            <span>Encerradas</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[11px] xl:text-xs font-mono ${
                abaAtiva === "encerradas"
                  ? "bg-black/30 text-white"
                  : "bg-white/10 text-white/70"
              }`}
            >
              {contadores.totalEncerradas}
            </span>
          </button>
        </div>

        {/* Barra de Pesquisa e Filtros */}
        <div className="flex items-center gap-2 flex-1 md:max-w-lg xl:max-w-2xl">
          {/* Input de Busca */}
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por N.P., motivo ou local..."
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-2 xl:py-2.5 text-xs sm:text-sm xl:text-base text-white placeholder:text-white/30 focus:outline-none focus:border-primary transition-colors"
            />
            {busca && (
              <button
                onClick={() => setBusca("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-white/40 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Select de Motivos */}
          <div className="shrink-0">
            <select
              value={filtroMotivo}
              onChange={(e) => setFiltroMotivo(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 xl:py-2.5 text-xs xl:text-sm text-white/80 focus:outline-none focus:border-primary cursor-pointer max-w-[140px] xl:max-w-[200px] truncate"
              title="Filtrar por motivo específico"
            >
              <option value="" className="bg-[#0b101b]">Todos os Motivos</option>
              {motivos.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#0b101b]">
                  {m.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Toggle de Modo de Exibição: Lista vs Cards */}
          <div className="hidden sm:flex items-center p-1 bg-black/40 border border-white/10 rounded-xl">
            <button
              onClick={() => setModoVisualizacao("lista")}
              className={`p-1.5 xl:p-2 rounded-lg transition-colors cursor-pointer ${
                modoVisualizacao === "lista"
                  ? "bg-primary text-white"
                  : "text-white/40 hover:text-white"
              }`}
              title="Visualização em Lista (Tabela)"
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setModoVisualizacao("cards")}
              className={`p-1.5 xl:p-2 rounded-lg transition-colors cursor-pointer ${
                modoVisualizacao === "cards"
                  ? "bg-primary text-white"
                  : "text-white/40 hover:text-white"
              }`}
              title="Visualização em Cards"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Notificações */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-white/50">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="text-sm">Carregando Notificações de Parada do Supabase...</span>
        </div>
      ) : listaFiltrada.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-[#0b101b]/40 border border-white/5 rounded-2xl text-center">
          <div className="p-4 rounded-2xl bg-white/5 text-primary mb-3">
            {abaAtiva === "ativas" ? (
              <CheckCircle2 size={36} className="text-emerald-400" />
            ) : (
              <Filter size={36} className="text-white/40" />
            )}
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            {abaAtiva === "ativas"
              ? busca || filtroMotivo || filtroStatusAtivas !== "todas"
                ? "Nenhuma parada ativa corresponde aos filtros aplicados"
                : "Tudo normal! Nenhuma parada ativa no momento 🚀"
              : "Nenhuma notificação encerrada encontrada"}
          </h3>
          <p className="text-xs sm:text-sm text-white/50 max-w-md">
            {abaAtiva === "ativas" && !busca && !filtroMotivo && filtroStatusAtivas === "todas"
              ? "Todos os serviços de rede e rotas ópticas estão operando dentro dos parâmetros de estabilidade."
              : "Tente redefinir os filtros de pesquisa ou cadastrar uma nova ocorrência."}
          </p>

          {(busca || filtroMotivo || filtroStatusAtivas !== "todas") && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroMotivo("");
                setFiltroStatusAtivas("todas");
              }}
              className="mt-4 px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white transition-colors cursor-pointer"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      ) : modoVisualizacao === "lista" ? (
        <ListaNotificacoes
          notificacoes={listaFiltrada}
          dataReferencia={dataReferencia}
          onEditar={(item) => setModalEditarTarget(item)}
          onAtualizarPrevisao={(item) => setModalProrrogarTarget(item)}
          onVerHistorico={(item) => setModalHistoricoTarget(item)}
          onEncerrar={(item) => setModalEncerrarTarget(item)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 xl:gap-6">
          {listaFiltrada.map((notificacao) => (
            <CardNotificacao
              key={notificacao.id}
              notificacao={notificacao}
              dataReferencia={dataReferencia}
              onEditar={(item) => setModalEditarTarget(item)}
              onAtualizarPrevisao={(item) => setModalProrrogarTarget(item)}
              onVerHistorico={(item) => setModalHistoricoTarget(item)}
              onEncerrar={(item) => setModalEncerrarTarget(item)}
            />
          ))}
        </div>
      )}

      {/* Modais */}
      {/* 1. Novo Cadastro */}
      <NovaNotificacaoModal
        isOpen={isNovoModalOpen}
        onClose={() => setIsNovoModalOpen(false)}
        motivos={motivos}
        usuarioId={usuarioId}
        onSuccess={() => carregarDados(false)}
      />

      {/* 2. Editar Notificação */}
      <EditarNotificacaoModal
        isOpen={!!modalEditarTarget}
        onClose={() => setModalEditarTarget(null)}
        notificacao={modalEditarTarget}
        motivos={motivos}
        onSuccess={() => carregarDados(false)}
      />

      {/* 3. Prorrogar Previsão */}
      <AtualizarPrevisaoModal
        isOpen={!!modalProrrogarTarget}
        onClose={() => setModalProrrogarTarget(null)}
        notificacao={modalProrrogarTarget}
        usuarioId={usuarioId}
        onSuccess={() => carregarDados(false)}
      />

      {/* 3. Ver Histórico */}
      <HistoricoPrevisoesModal
        isOpen={!!modalHistoricoTarget}
        onClose={() => setModalHistoricoTarget(null)}
        notificacao={modalHistoricoTarget}
      />

      {/* 4. Encerrar Parada */}
      <EncerrarModal
        isOpen={!!modalEncerrarTarget}
        onClose={() => setModalEncerrarTarget(null)}
        notificacao={modalEncerrarTarget}
        usuarioId={usuarioId}
        onSuccess={() => carregarDados(false)}
      />
    </div>
  );
}
