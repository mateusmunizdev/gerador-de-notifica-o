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
  formatarDataHoraCurta,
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
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-white/50 uppercase tracking-wider text-[10px] font-semibold">
              <th className="py-1.5 px-2">N.P. #</th>
              <th className="py-1.5 px-2">Descrição / Regiões Afetadas</th>
              <th className="py-1.5 px-1.5 text-center">Status / Prazo</th>
              <th className="py-1.5 px-1 text-center">Afetados</th>
              <th className="py-1.5 px-1.5">Início</th>
              <th className="py-1.5 px-1.5">Previsão</th>
              <th className="py-1.5 px-1.5">Motivo</th>
              <th className="py-1.5 px-2 text-right pr-2.5">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {notificacoes.map((notif) => {
              const statusPrazo = calcularStatusPrazo(notif, dataReferencia);
              const isEncerrada = notif.status === "encerrada";
              const isExpandido = expandidoId === notif.id;
              const clientes = Number(notif.clientes_afetados) || 0;
              const inicio = formatarDataHoraCurta(notif.data_hora_parada);
              const prev = formatarDataHoraCurta(notif.previsao_normalizacao);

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
                  {/* Coluna 1: Número da N.P. */}
                  <td className="py-1.5 px-2 whitespace-nowrap">
                    <span className="font-mono font-bold text-xs text-primary group-hover:underline">
                      #{notif.numero || "—"}
                    </span>
                  </td>

                  {/* Coluna 2: Descrição / Impacto */}
                  <td className="py-1.5 px-2 max-w-[160px] sm:max-w-xs md:max-w-sm">
                    <div className="flex items-center gap-1">
                      <span
                        title={notif.descricao}
                        className={`leading-tight text-[11px] text-white/85 ${
                          !isExpandido
                            ? "truncate block"
                            : "whitespace-pre-wrap block"
                        }`}
                      >
                        {notif.descricao}
                      </span>
                      {((notif.descricao && notif.descricao.length > 35) || notif.descricao_normalizacao) && (
                        <button
                          onClick={() => toggleExpand(notif.id)}
                          className="text-[10px] text-primary/70 hover:text-primary shrink-0 cursor-pointer p-0.5"
                          title={isExpandido ? "Recolher texto" : "Expandir texto completo"}
                        >
                          {isExpandido ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                        </button>
                      )}
                    </div>
                    {isExpandido && notif.descricao_normalizacao && (
                      <div className="mt-1.5 p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-200">
                        <span className="text-emerald-400 font-semibold block mb-0.5">
                          ✓ Normalização:
                        </span>
                        <span className="whitespace-pre-wrap text-emerald-100/90">{notif.descricao_normalizacao}</span>
                      </div>
                    )}
                  </td>

                  {/* Coluna 3: Status / Prazo */}
                  <td className="py-1 px-1.5 whitespace-nowrap text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                        statusPrazo.isExpirada
                          ? "bg-red-500/20 text-red-300 border-red-500/40 animate-pulse"
                          : isEncerrada
                          ? "bg-slate-700/30 text-slate-300 border-slate-600/30"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      }`}
                    >
                      {statusPrazo.isExpirada ? (
                        <AlertTriangle size={11} className="text-red-300 shrink-0" />
                      ) : isEncerrada ? (
                        <CheckCircle2 size={11} className="text-slate-300 shrink-0" />
                      ) : (
                        <Timer size={11} className="text-emerald-300 shrink-0" />
                      )}
                      <span className="uppercase text-[10px] tracking-wide">{statusPrazo.label}</span>
                      <span className="font-mono text-[9px] opacity-90">({statusPrazo.tempoTexto})</span>
                    </span>
                  </td>

                  {/* Coluna 4: Clientes Afetados */}
                  <td className="py-1.5 px-1 whitespace-nowrap text-center">
                    <span
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full font-mono font-semibold text-[10px] border ${corClientes}`}
                      title={`${clientes} cliente(s) impactado(s)`}
                    >
                      <Users size={9} />
                      {clientes.toLocaleString("pt-BR")}
                    </span>
                  </td>

                  {/* Coluna 5: Início */}
                  <td className="py-1.5 px-1.5 whitespace-nowrap text-[11px]" title={inicio.full}>
                    <div className="flex items-center gap-1">
                      <Calendar size={10} className="text-white/40 shrink-0" />
                      <span className="font-mono text-white/80">{inicio.data}</span>
                      <span className="text-white/45 text-[10px]">{inicio.hora}</span>
                    </div>
                  </td>

                  {/* Coluna 6: Previsão Normalização */}
                  <td className="py-1.5 px-1.5 whitespace-nowrap text-[11px]" title={prev.full}>
                    <div className="flex items-center gap-1">
                      <Clock size={10} className={statusPrazo.isExpirada ? "text-red-400 shrink-0" : "text-primary shrink-0"} />
                      <span
                        className={`font-mono font-semibold ${
                          statusPrazo.isExpirada ? "text-red-400" : "text-primary"
                        }`}
                      >
                        {prev.data}
                      </span>
                      <span className={`text-[10px] ${statusPrazo.isExpirada ? "text-red-300/70" : "text-white/45"}`}>
                        {prev.hora}
                      </span>
                    </div>
                    {isEncerrada && notif.encerrada_em && (
                      <div className="text-[9px] text-emerald-400" title={`Fim: ${formatarDataHora(notif.encerrada_em)}`}>
                        Fim: {formatarDataHoraCurta(notif.encerrada_em).data} {formatarDataHoraCurta(notif.encerrada_em).hora}
                      </div>
                    )}
                  </td>

                  {/* Coluna 7: Motivo */}
                  <td className="py-1.5 px-1.5 whitespace-nowrap">
                    <span
                      className="font-medium text-white/80 text-[11px] truncate max-w-[95px] block"
                      title={notif.motivos_parada?.nome || notif.motivo || "—"}
                    >
                      {notif.motivos_parada?.nome || notif.motivo || "—"}
                    </span>
                  </td>

                  {/* Coluna 8: Ações */}
                  <td className="py-1.5 px-2 whitespace-nowrap text-right pr-2.5">
                    <div className="inline-flex items-center gap-1 justify-end">
                      {/* Botão Editar */}
                      <button
                        onClick={() => onEditar(notif)}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/70 hover:text-primary border border-white/10 transition-colors cursor-pointer"
                        title="Editar N.P."
                      >
                        <Edit size={11} />
                      </button>

                      {/* Botão Copiar */}
                      <button
                        onClick={() => handleCopiar(notif)}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Copiar N.P. para WhatsApp"
                      >
                        {copiadoId === notif.id ? (
                          <Check size={11} className="text-emerald-400" />
                        ) : (
                          <Copy size={11} />
                        )}
                      </button>

                      {/* Botão Histórico */}
                      <button
                        onClick={() => onVerHistorico(notif)}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Ver histórico de previsões"
                      >
                        <History size={11} className="text-primary" />
                      </button>

                      {!isEncerrada && (
                        <>
                          {/* Prorrogar Previsão */}
                          <button
                            onClick={() => onAtualizarPrevisao(notif)}
                            className="flex items-center gap-0.5 px-1.5 py-1 rounded bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-semibold transition-all cursor-pointer text-[10px]"
                            title="Prorrogar previsão"
                          >
                            <Clock size={11} />
                            <span className="hidden xl:inline">Prorrogar</span>
                          </button>

                          {/* Encerrar Parada */}
                          <button
                            onClick={() => onEncerrar(notif)}
                            className="flex items-center gap-0.5 px-1.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 font-semibold transition-all cursor-pointer text-[10px]"
                            title="Encerrar notificação"
                          >
                            <CheckCircle2 size={11} />
                            <span className="hidden xl:inline">Encerrar</span>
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
