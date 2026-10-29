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

export default function CardNotificacao({
  notificacao,
  dataReferencia = new Date(),
  onEditar,
  onAtualizarPrevisao,
  onVerHistorico,
  onEncerrar,
}) {
  const [copiado, setCopiado] = useState(false);
  const [expandido, setExpandido] = useState(false);

  const statusPrazo = calcularStatusPrazo(notificacao, dataReferencia);
  const isEncerrada = notificacao.status === "encerrada";
  const clientes = Number(notificacao.clientes_afetados) || 0;

  const handleCopiar = () => {
    const texto = formatarTextoNotificacaoParaCopia(notificacao);
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    toast.info(`N.P. #${notificacao.numero} copiada para a área de transferência!`);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div
      className={`relative w-full rounded-2xl bg-[#0b101b]/90 border ${statusPrazo.borderCard} backdrop-blur-md p-5 flex flex-col gap-4 transition-all duration-300 hover:shadow-xl`}
    >
      {/* Top Header do Card: Número, Motivo e Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1 rounded-lg bg-primary/10 border border-primary/30 text-primary font-mono font-bold text-sm">
            N.P. #{notificacao.numero || "—"}
          </div>

          <span className="text-white font-semibold text-base">
            {notificacao.motivos_parada?.nome || "Parada de Rede"}
          </span>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-white/5 border border-white/10 text-amber-400 flex items-center gap-1">
            <Users size={12} />
            {clientes.toLocaleString("pt-BR")} afetados
          </span>
        </div>

        {/* Badges de Status */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${statusPrazo.bgBadge}`}
          >
            {statusPrazo.isExpirada ? (
              <AlertTriangle size={13} className="animate-bounce" />
            ) : isEncerrada ? (
              <CheckCircle2 size={13} />
            ) : (
              <Timer size={13} />
            )}
            <span>{statusPrazo.label}</span>
            <span className="opacity-75 font-mono text-[11px]">
              ({statusPrazo.tempoTexto})
            </span>
          </span>
        </div>
      </div>

      {/* Grid de Informações de Horário */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs bg-white/[0.02] p-3 rounded-xl border border-white/5">
        <div className="flex flex-col gap-1">
          <span className="text-white/40 flex items-center gap-1">
            <Calendar size={13} /> Início da Parada
          </span>
          <span className="text-white/90 font-medium">
            {formatarDataHora(notificacao.data_hora_parada)}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-white/40 flex items-center gap-1">
            <Clock size={13} /> Previsão de Normalização
          </span>
          <span
            className={`font-mono font-semibold ${
              statusPrazo.isExpirada ? "text-red-400 font-bold" : "text-primary"
            }`}
          >
            {formatarDataHora(notificacao.previsao_normalizacao)}
          </span>
        </div>

        {isEncerrada && (
          <div className="flex flex-col gap-1">
            <span className="text-emerald-400/80 flex items-center gap-1">
              <CheckCircle2 size={13} /> Normalizado em
            </span>
            <span className="text-emerald-400 font-medium">
              {formatarDataHora(notificacao.encerrada_em)}
            </span>
          </div>
        )}
      </div>

      {/* Descrição do Problema */}
      <div className="text-xs text-white/80 leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
        <div className="flex items-center justify-between text-white/40 mb-1">
          <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold">
            <FileText size={12} /> Descrição / Impacto
          </span>
          {notificacao.descricao && notificacao.descricao.length > 120 && (
            <button
              onClick={() => setExpandido(!expandido)}
              className="text-primary hover:underline flex items-center gap-0.5 text-[11px] cursor-pointer"
            >
              {expandido ? (
                <>
                  Menos <ChevronUp size={12} />
                </>
              ) : (
                <>
                  Ver mais <ChevronDown size={12} />
                </>
              )}
            </button>
          )}
        </div>
        <p className={!expandido ? "line-clamp-2" : "whitespace-pre-wrap"}>
          {notificacao.descricao}
        </p>
      </div>

      {/* Descrição de Normalização (quando encerrada) */}
      {isEncerrada && notificacao.descricao_normalizacao && (
        <div className="text-xs leading-relaxed bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-200">
          <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] uppercase tracking-wider font-semibold mb-1">
            <CheckCircle2 size={12} /> Descrição de Normalização
          </div>
          <p className="whitespace-pre-wrap text-emerald-100/90">
            {notificacao.descricao_normalizacao}
          </p>
        </div>
      )}

      {/* Barra de Ações */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 flex-wrap">
        {/* Ação 1: Copiar */}
        <button
          onClick={handleCopiar}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-medium border border-white/10 transition-colors cursor-pointer"
          title="Copiar texto formatado para envio no WhatsApp"
        >
          {copiado ? (
            <>
              <Check size={14} className="text-emerald-400" />
              <span className="text-emerald-400">Copiado</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copiar N.P.</span>
            </>
          )}
        </button>

        {/* Ações da Direita */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Botão de Editar */}
          <button
            onClick={() => onEditar(notificacao)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-primary text-xs font-medium border border-white/10 transition-colors cursor-pointer"
            title="Editar informações da N.P."
          >
            <Edit size={14} />
            <span>Editar</span>
          </button>

          {/* Botão de Histórico */}
          <button
            onClick={() => onVerHistorico(notificacao)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-medium border border-white/10 transition-colors cursor-pointer"
            title="Ver histórico de previsões desta notificação"
          >
            <History size={14} className="text-primary" />
            <span>Histórico</span>
          </button>

          {!isEncerrada && (
            <>
              {/* Botão de Prorrogar */}
              <button
                onClick={() => onAtualizarPrevisao(notificacao)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary hover:text-white border border-primary/30 text-xs font-semibold transition-all cursor-pointer"
                title="Prorrogar ou retificar previsão"
              >
                <Clock size={14} />
                <span>Prorrogar Previsão</span>
              </button>

              {/* Botão de Encerrar */}
              <button
                onClick={() => onEncerrar(notificacao)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/40 text-xs font-semibold transition-all cursor-pointer"
                title="Encerrar notificação e confirmar normalização"
              >
                <CheckCircle2 size={14} />
                <span>Encerrar Parada</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
