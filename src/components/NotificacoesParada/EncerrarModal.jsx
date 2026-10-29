import { useState, useEffect } from "react";
import { X, CheckCircle2, AlertTriangle, Loader2, Clock, FileText } from "lucide-react";
import { toast } from "react-toastify";
import { formatarDataHora } from "../../utils/notificacoesUtils";
import { encerrarNotificacao } from "../../services/notificacoesParadaService";

export default function EncerrarModal({
  isOpen,
  onClose,
  notificacao,
  usuarioId = null,
  onSuccess,
}) {
  const [descricaoNormalizacao, setDescricaoNormalizacao] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDescricaoNormalizacao("");
    }
  }, [isOpen]);

  if (!isOpen || !notificacao) return null;

  // Cálculo de duração da parada
  const inicio = new Date(notificacao.data_hora_parada);
  const agora = new Date();
  const diffMs = Math.max(0, agora - inicio);
  const minutosTotais = Math.floor(diffMs / 60000);
  const horas = Math.floor(minutosTotais / 60);
  const minutos = minutosTotais % 60;
  const duracaoTexto = `${horas}h ${minutos}min`;

  const handleConfirmar = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const descNormalizacaoTrimmed = descricaoNormalizacao.trim();

    if (!descNormalizacaoTrimmed) {
      toast.error("Informe a descrição de normalização para poder encerrar a notificação.");
      return;
    }

    try {
      setIsSubmitting(true);
      await encerrarNotificacao({
        notificacaoId: notificacao.id,
        encerradaPor: usuarioId,
        descricaoNormalizacao: descNormalizacaoTrimmed,
      });

      toast.success(`Notificação N.P. #${notificacao.numero} encerrada com sucesso!`);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao encerrar notificação: " + (err.message || "Tente novamente"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div
        className="absolute inset-0"
        onClick={() => !isSubmitting && onClose()}
      />

      <div className="relative w-full max-w-lg bg-[#0b101b] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-emerald-500/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Encerrar Notificação de Parada
              </h3>
              <p className="text-xs text-white/50">
                Confirmar normalização completa do serviço
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Formulário / Corpo */}
        <form onSubmit={handleConfirmar} className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between text-white/60">
              <span>Identificador:</span>
              <span className="font-bold text-white font-mono">
                N.P. #{notificacao.numero}
              </span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Motivo:</span>
              <span className="text-primary font-medium">
                {notificacao.motivos_parada?.nome || "Não informado"}
              </span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Clientes Impactados:</span>
              <span className="text-amber-400 font-bold font-mono">
                {Number(notificacao.clientes_afetados || 0).toLocaleString("pt-BR")}
              </span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Início da Parada:</span>
              <span>{formatarDataHora(notificacao.data_hora_parada)}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Duração Total Estimada:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1 font-mono">
                <Clock size={12} /> {duracaoTexto}
              </span>
            </div>
          </div>

          {/* Campo Descrição de Normalização (Obrigatório) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-white/90 uppercase tracking-wider mb-2">
              <FileText size={14} className="text-emerald-400" />
              Descrição de Normalização <span className="text-red-400 font-bold">*</span>
            </label>
            <textarea
              rows={3}
              value={descricaoNormalizacao}
              onChange={(e) => setDescricaoNormalizacao(e.target.value)}
              placeholder="Descreva detalhadamente a causa identificada e o procedimento realizado para normalizar o serviço..."
              required
              disabled={isSubmitting}
              className="w-full bg-black/40 border border-white/15 focus:border-emerald-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none transition-colors resize-y min-h-[75px] placeholder:text-white/30"
            />
            <p className="text-[11px] text-white/40 mt-1">
              * Campo obrigatório para concluir o encerramento da N.P.
            </p>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>
              Ao confirmar o encerramento, esta notificação sairá da lista de
              ativas e será movida para o histórico de encerradas com a data,
              hora e justificativa de normalização registradas.
            </span>
          </div>

          {/* Botões */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !descricaoNormalizacao.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-all shadow-lg shadow-emerald-500/25 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Encerrando...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Confirmar Normalização
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
