import { useState } from "react";
import {
  Clock,
  Calendar,
  AlertTriangle,
  Copy,
  History,
  CheckCircle2,
  FileText,
  Check,
  Timer,
  ChevronDown,
  ChevronUp,
  Users,
  Edit,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  calcularStatusPrazo,
  formatarDataHora,
  formatarTextoNotificacaoParaCopia,
} from "../../utils/notificacoesUtils";

export default function ListaNotificacoes({
  notificacoes = [],
  dataReferencia = new Date(),
  onEditar,
  onAtualizarPrevisao,
  onVerHistorico,
  onEncerrar,
}) {
  const [copiadoId, setCopiadoId] = useState(null);
  const [expandidoId, setExpandidoId] = useState(null);

  const handleCopiar = (notificacao) => {
    const texto = formatarTextoNotificacaoParaCopia(notificacao);
    navigator.clipboard.writeText(texto);
    setCopiadoId(notificacao.id);
    toast.info(`N.P. #${notificacao.numero} copiada para a área de transferência!`);
    setTimeout(() => setCopiadoId(null), 2000);
  };

  const toggleExpand = (id) => {
    setExpandidoId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full bg-[#0b101b]/90 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Tabela para Desktop e Tablets */}
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-xs xl:text-sm border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-white/50 uppercase tracking-wider text-[11px] xl:text-xs font-semibold">
              <th className="py-2.5 xl:py-4 px-3 xl:px-4">N.P. #</th>
              <th className="py-2.5 xl:py-4 px-3 xl:px-4 min-w-[260px] xl:min-w-[380px]">Descrição / Regiões Afetadas</th>
              <th className="py-2.5 xl:py-4 px-3 xl:px-4">Status / Prazo</th>
              <th className="py-2.5 xl:py-4 px-2 xl:px-3 text-center">Afetados</th>
              <th className="py-2.5 xl:py-4 px-2.5 xl:px-4">Início</th>
              <th className="py-2.5 xl:py-4 px-2.5 xl:px-4">Previsão</th>
              <th className="py-2.5 xl:py-4 px-2.5 xl:px-4">Motivo</th>
              <th className="py-2.5 xl:py-4 px-3 xl:px-4 text-right pr-4">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {notificacoes.map((notif) => {
              const statusPrazo = calcularStatusPrazo(notif, dataReferencia);
              const isEncerrada = notif.status === "encerrada";
              const isExpandido = expandidoId === notif.id;
              const clientes = Number(notif.clientes_afetados) || 0;

              // Cor da tag de clientes afetados (padrão NOC)
              const corClientes =
                clientes === 0
                  ? "text-slate-400 bg-white/5 border-white/10"
                  : clientes <= 50
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : clientes <= 300
                  ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                  : "text-red-400 bg-red-500/10 border-red-500/20";

              return (
                <tr
                  key={notif.id}
                  className={`group transition-colors duration-150 relative hover:bg-white/[0.04] ${
                    statusPrazo.isExpirada ? "bg-red-500/[0.02]" : ""
                  }`}
                >
                  {/* Coluna 1: Número da N.P. (sem barrinha lateral) */}
                  <td className="py-2.5 xl:py-4 px-3 xl:px-4 whitespace-nowrap">
                    <span className="font-mono font-bold text-xs xl:text-sm text-primary group-hover:underline">
                      #{notif.numero || "—"}
                    </span>
                  </td>

                  {/* Coluna 2: Descrição / Impacto */}
                  <td className="py-2.5 xl:py-4 px-3 xl:px-4 max-w-xs md:max-w-md lg:max-w-lg xl:max-w-2xl">
                    <div className="flex items-center gap-1.5">
                      <span
                        title={notif.descricao}
                        className={`leading-normal text-[12px] xl:text-sm text-white/85 ${
                          !isExpandido
                            ? "whitespace-nowrap overflow-hidden text-ellipsis block max-w-[280px] lg:max-w-[420px] xl:max-w-[600px] 2xl:max-w-[800px]"
                            : "whitespace-pre-wrap block"
                        }`}
                      >
                        {notif.descricao}
                      </span>
                      {notif.descricao && notif.descricao.length > 55 && (
                        <button
                          onClick={() => toggleExpand(notif.id)}
                          className="text-[10px] text-primary/70 hover:text-primary shrink-0 cursor-pointer p-0.5"
                          title={isExpandido ? "Recolher texto" : "Expandir texto completo"}
                        >
                          {isExpandido ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Coluna 3: Status / Prazo (Cores mais vivas e nítidas) */}
                  <td
                    className={`py-2 xl:py-3 px-3.5 xl:px-4 whitespace-nowrap transition-colors ${
                      statusPrazo.isExpirada
                        ? "bg-red-600/35 text-red-100 border-y border-red-500/40 shadow-[inset_0_0_12px_rgba(239,68,68,0.25)]"
                        : isEncerrada
                        ? "bg-slate-700/40 text-slate-200 border-y border-slate-600/30"
                        : "bg-emerald-600/35 text-emerald-100 border-y border-emerald-500/40 shadow-[inset_0_0_12px_rgba(16,185,129,0.25)]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-[13px] xl:text-base">
                      {statusPrazo.isExpirada ? (
                        <AlertTriangle size={15} className="text-red-300 shrink-0 animate-pulse xl:w-5 xl:h-5" />
                      ) : isEncerrada ? (
                        <CheckCircle2 size={15} className="text-slate-300 shrink-0 xl:w-5 xl:h-5" />
                      ) : (
                        <Timer size={15} className="text-emerald-300 shrink-0 xl:w-5 xl:h-5" />
                      )}
                      <span className="tracking-wide uppercase drop-shadow-sm">
                        {statusPrazo.label}
                      </span>
                      <span className="font-mono text-[11px] xl:text-sm font-semibold opacity-95 ml-0.5 drop-shadow-sm">
                        ({statusPrazo.tempoTexto})
                      </span>
                    </div>
                  </td>

                  {/* Coluna 4: Clientes Afetados */}
                  <td className="py-2.5 xl:py-4 px-2 xl:px-3 whitespace-nowrap text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono font-semibold text-[10px] xl:text-xs border ${corClientes}`}
                      title={`${clientes} cliente(s) impactado(s)`}
                    >
                      <Users size={10} className="xl:w-3.5 xl:h-3.5" />
                      {clientes.toLocaleString("pt-BR")}
                    </span>
                  </td>

                  {/* Coluna 5: Início */}
                  <td className="py-2.5 xl:py-4 px-2.5 xl:px-4 whitespace-nowrap text-white/70 text-[11px] xl:text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar size={11} className="text-white/40 shrink-0 xl:w-4 xl:h-4" />
                      <span>{formatarDataHora(notif.data_hora_parada)}</span>
                    </div>
                  </td>

                  {/* Coluna 6: Previsão Normalização */}
                  <td className="py-2.5 xl:py-4 px-2.5 xl:px-4 whitespace-nowrap text-[11px] xl:text-sm">
                    <div className="flex items-center gap-1">
                      <Clock size={11} className={`xl:w-4 xl:h-4 ${statusPrazo.isExpirada ? "text-red-400 shrink-0" : "text-primary shrink-0"}`} />
                      <span
                        className={`font-mono font-semibold ${
                          statusPrazo.isExpirada ? "text-red-400 font-bold" : "text-primary"
                        }`}
                      >
                        {formatarDataHora(notif.previsao_normalizacao)}
                      </span>
                    </div>
                    {isEncerrada && notif.encerrada_em && (
                      <div className="text-[10px] xl:text-xs text-emerald-400">
                        Fim: {formatarDataHora(notif.encerrada_em)}
                      </div>
                    )}
                  </td>

                  {/* Coluna 7: Motivo (No lugar de Status) */}
                  <td className="py-2.5 xl:py-4 px-2.5 xl:px-4 whitespace-nowrap">
                    <span className="font-medium text-white/90 text-xs xl:text-sm">
                      {notif.motivos_parada?.nome || notif.motivo || "Não informado"}
                    </span>
                  </td>

                  {/* Coluna 8: Ações */}
                  <td className="py-2.5 xl:py-4 px-3 xl:px-4 whitespace-nowrap text-right pr-4">
                    <div className="inline-flex items-center gap-1 xl:gap-2 justify-end">
                      {/* Botão Editar */}
                      <button
                        onClick={() => onEditar(notif)}
                        className="p-1.5 xl:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-primary border border-white/10 transition-colors cursor-pointer"
                        title="Editar N.P. (descrição, motivo, afetados)"
                      >
                        <Edit size={12} className="xl:w-4 xl:h-4" />
                      </button>

                      {/* Botão Copiar */}
                      <button
                        onClick={() => handleCopiar(notif)}
                        className="p-1.5 xl:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Copiar N.P. formatada para WhatsApp"
                      >
                        {copiadoId === notif.id ? (
                          <Check size={12} className="text-emerald-400 xl:w-4 xl:h-4" />
                        ) : (
                          <Copy size={12} className="xl:w-4 xl:h-4" />
                        )}
                      </button>

                      {/* Botão Histórico */}
                      <button
                        onClick={() => onVerHistorico(notif)}
                        className="p-1.5 xl:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Ver histórico de previsões"
                      >
                        <History size={12} className="text-primary xl:w-4 xl:h-4" />
                      </button>

                      {!isEncerrada && (
                        <>
                          {/* Prorrogar Previsão */}
                          <button
                            onClick={() => onAtualizarPrevisao(notif)}
                            className="flex items-center gap-1 px-2 xl:px-3 py-1 xl:py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-semibold transition-all cursor-pointer text-[10px] xl:text-xs"
                            title="Prorrogar ou alterar previsão de normalização"
                          >
                            <Clock size={11} className="xl:w-3.5 xl:h-3.5" />
                            <span>Prorrogar</span>
                          </button>

                          {/* Encerrar Parada */}
                          <button
                            onClick={() => onEncerrar(notif)}
                            className="flex items-center gap-1 px-2 xl:px-3 py-1 xl:py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 font-semibold transition-all cursor-pointer text-[10px] xl:text-xs"
                            title="Encerrar notificação e confirmar normalização"
                          >
                            <CheckCircle2 size={11} className="xl:w-3.5 xl:h-3.5" />
                            <span>Encerrar</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
