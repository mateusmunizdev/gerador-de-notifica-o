import { useState, useEffect } from "react";
import { X, Clock, History, AlertCircle, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import { formatarDataHora, toInputDateTime } from "../../utils/notificacoesUtils";
import {
  atualizarPrevisaoNotificacao,
  buscarHistoricoPrevisoes,
} from "../../services/notificacoesParadaService";

export default function AtualizarPrevisaoModal({
  isOpen,
  onClose,
  notificacao,
  usuarioId = null,
  onSuccess,
}) {
  const [novaPrevisao, setNovaPrevisao] = useState("");
  const [observacao, setObservacao] = useState("");
  const [historico, setHistorico] = useState([]);
  const [isLoadingHistorico, setIsLoadingHistorico] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && notificacao) {
      // Sugere nova previsão baseada na atual + 1 hora
      const base = notificacao.previsao_normalizacao
        ? new Date(notificacao.previsao_normalizacao)
        : new Date();
      const sugerida = new Date(base.getTime() + 60 * 60 * 1000);
      setNovaPrevisao(toInputDateTime(sugerida));
      setObservacao("");

      // Carregar histórico
      carregarHistorico();
    }
  }, [isOpen, notificacao]);

  const carregarHistorico = async () => {
    if (!notificacao?.id) return;
    try {
      setIsLoadingHistorico(true);
      const data = await buscarHistoricoPrevisoes(notificacao.id);
      setHistorico(data);
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    } finally {
      setIsLoadingHistorico(false);
    }
  };

  if (!isOpen || !notificacao) return null;

  const adicionarMinutos = (minutos) => {
    const base = novaPrevisao ? new Date(novaPrevisao) : new Date();
    const nova = new Date(base.getTime() + minutos * 60 * 1000);
    setNovaPrevisao(toInputDateTime(nova));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!novaPrevisao) {
      toast.error("Informe a nova previsão");
      return;
    }

    const novaPrevisaoObj = new Date(novaPrevisao);
    const agora = new Date();

    if (novaPrevisaoObj <= agora) {
      toast.warning("A nova previsão informada já está no passado.");
    }

    try {
      setIsSubmitting(true);
      await atualizarPrevisaoNotificacao({
        notificacaoId: notificacao.id,
        previsaoAnterior: notificacao.previsao_normalizacao,
        novaPrevisao: novaPrevisaoObj.toISOString(),
        observacao: observacao.trim() || null,
        alteradaPor: usuarioId,
      });

      toast.success("Previsão atualizada com sucesso!");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao atualizar previsão: " + (err.message || "Tente novamente"));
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

      <div className="relative w-full max-w-xl bg-[#0b101b] border border-primary/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-gradient-to-r from-primary/10 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/20 text-primary border border-primary/30">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Prorrogar / Atualizar Previsão
              </h3>
              <p className="text-xs text-white/50">
                N.P. #{notificacao.numero} — {notificacao.motivos_parada?.nome || "Parada de Rede"}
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

        {/* Corpo */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          {/* Previsão Atual */}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
            <span className="text-xs text-white/60">Previsão Atual Vigente:</span>
            <span className="text-sm font-mono font-semibold text-primary">
              {formatarDataHora(notificacao.previsao_normalizacao)}
            </span>
          </div>

          {/* Campo Nova Previsão */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
              <Clock size={14} className="text-primary" />
              Nova Data e Hora Prevista
            </label>
            <input
              type="datetime-local"
              value={novaPrevisao}
              onChange={(e) => setNovaPrevisao(e.target.value)}
              required
              className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors"
            />
            {/* Atalhos */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[10px] text-white/40 flex items-center gap-1">
                <Sparkles size={11} /> Estender:
              </span>
              {[30, 60, 120, 240].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => adicionarMinutos(m)}
                  className="text-[10px] px-2 py-0.5 rounded bg-white/5 hover:bg-primary/20 text-white/70 hover:text-primary border border-white/10 transition-colors cursor-pointer"
                >
                  +{m < 60 ? `${m}min` : `${m / 60}h`}
                </button>
              ))}
            </div>
          </div>

          {/* Justificativa / Observação */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
              <AlertCircle size={14} className="text-primary" />
              Motivo da Prorrogação / Observações
            </label>
            <textarea
              rows={3}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex.: Dificuldade de acesso ao poste devido a chuvas fortes; necessidade de lançamento de 150m de cabo óptico sobressalente."
              className="w-full bg-black/40 border border-white/15 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-primary transition-colors resize-y placeholder:text-white/30"
            />
          </div>

          {/* Histórico Anterior */}
          <div className="pt-2 border-t border-white/10">
            <h4 className="text-xs font-semibold text-white/70 flex items-center gap-1.5 mb-2.5">
              <History size={14} className="text-primary" />
              Histórico de Alterações Anteriores ({historico.length})
            </h4>

            {isLoadingHistorico ? (
              <div className="flex items-center justify-center py-4 text-xs text-white/40">
                <Loader2 size={16} className="animate-spin mr-2 text-primary" /> Carregando histórico...
              </div>
            ) : historico.length === 0 ? (
              <p className="text-xs text-white/40 italic py-2">
                Nenhuma alteração de prazo foi registrada anteriormente nesta N.P.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                {historico.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between text-white/50 text-[11px]">
                      <span>{formatarDataHora(item.alterada_em)}</span>
                      <span className="text-primary font-mono">
                        Novo prazo: {formatarDataHora(item.nova_previsao)}
                      </span>
                    </div>
                    {item.previsao_anterior && (
                      <div className="text-[11px] text-white/40">
                        Anterior: {formatarDataHora(item.previsao_anterior)}
                      </div>
                    )}
                    {item.observacao && (
                      <div className="text-white/80 italic text-[11px] bg-white/5 p-1.5 rounded mt-0.5">
                        "{item.observacao}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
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
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-primary/80 text-white text-sm font-semibold transition-all shadow-lg shadow-primary/25 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Confirmar Prorrogação
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
