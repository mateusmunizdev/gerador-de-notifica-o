import { useState, useEffect } from "react";
import { X, Clock, Calendar, History, AlertCircle, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import { formatarDataHora } from "../../utils/notificacoesUtils";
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
  const [dataPrevista, setDataPrevista] = useState("");
  const [horaPrevista, setHoraPrevista] = useState("");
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
      const pad = (n) => String(n).padStart(2, "0");

      setDataPrevista(
        `${sugerida.getFullYear()}-${pad(sugerida.getMonth() + 1)}-${pad(sugerida.getDate())}`
      );
      setHoraPrevista(`${pad(sugerida.getHours())}:${pad(sugerida.getMinutes())}`);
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

  // Função para somar minutos/horas mantendo data e hora atualizadas
  const adicionarMinutos = (minutos) => {
    const base =
      dataPrevista && horaPrevista
        ? new Date(`${dataPrevista}T${horaPrevista}:00`)
        : new Date();
    const nova = new Date(base.getTime() + minutos * 60 * 1000);
    const pad = (n) => String(n).padStart(2, "0");

    setDataPrevista(
      `${nova.getFullYear()}-${pad(nova.getMonth() + 1)}-${pad(nova.getDate())}`
    );
    setHoraPrevista(`${pad(nova.getHours())}:${pad(nova.getMinutes())}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!dataPrevista || !horaPrevista) {
      toast.error("Informe a data e a hora da nova previsão");
      return;
    }

    const novaPrevisaoObj = new Date(`${dataPrevista}T${horaPrevista}:00`);

    if (isNaN(novaPrevisaoObj.getTime())) {
      toast.error("Data ou horário inválido");
      return;
    }

    const agora = new Date();
    if (novaPrevisaoObj <= agora) {
      toast.warning("Atenção: A nova previsão informada já está no passado.");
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
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4 custom-scrollbar flex-1 w-full">
          {/* Previsão Atual */}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
            <span className="text-xs text-white/60">Previsão Atual Vigente:</span>
            <span className="text-sm font-mono font-semibold text-primary">
              {formatarDataHora(notificacao.previsao_normalizacao)}
            </span>
          </div>

          {/* Escolha Explícita de Data e Hora */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
              Nova Previsão de Normalização
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-white/50 flex items-center gap-1 mb-1 font-medium">
                  <Calendar size={12} className="text-primary" /> Data Prevista
                </span>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={dataPrevista}
                    onChange={(e) => setDataPrevista(e.target.value)}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    required
                    className="w-full bg-black/40 border border-white/15 rounded-lg pl-3 pr-9 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer input-picker-custom"
                  />
                  <div className="absolute right-3 pointer-events-none text-white/90 flex items-center justify-center">
                    <Calendar size={16} className="text-white drop-shadow-sm" />
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-white/50 flex items-center gap-1 mb-1 font-medium">
                  <Clock size={12} className="text-primary" /> Horário Previsto
                </span>
                <div className="relative flex items-center">
                  <input
                    type="time"
                    value={horaPrevista}
                    onChange={(e) => setHoraPrevista(e.target.value)}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    required
                    className="w-full bg-black/40 border border-white/15 rounded-lg pl-3 pr-9 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer input-picker-custom"
                  />
                  <div className="absolute right-3 pointer-events-none text-white/90 flex items-center justify-center">
                    <Clock size={16} className="text-white drop-shadow-sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* Atalhos Rápidos para Somar Horas */}
            <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
              <span className="text-[11px] text-white/40 flex items-center gap-1 font-medium">
                <Sparkles size={11} className="text-primary" /> Ou adicione:
              </span>
              {[30, 60, 120, 240, 480].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => adicionarMinutos(m)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-white/5 hover:bg-primary/20 text-white/80 hover:text-primary border border-white/10 transition-colors cursor-pointer font-mono font-medium"
                >
                  +{m < 60 ? `${m}m` : `${m / 60}h`}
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
          <div className="pt-2 border-t border-white/10 w-full overflow-hidden">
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
              <div className="space-y-2 max-h-40 overflow-y-auto overflow-x-hidden custom-scrollbar pr-1 w-full">
                {historico.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs flex flex-col gap-1 w-full overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-white/50 text-[11px]">
                      <span className="whitespace-nowrap">{formatarDataHora(item.alterada_em)}</span>
                      <span className="text-primary font-mono whitespace-nowrap">
                        Novo prazo: {formatarDataHora(item.nova_previsao)}
                      </span>
                    </div>
                    {item.previsao_anterior && (
                      <div className="text-[11px] text-white/40 truncate">
                        Anterior: {formatarDataHora(item.previsao_anterior)}
                      </div>
                    )}
                    {item.observacao && (
                      <div className="text-white/80 italic text-[11px] bg-white/5 p-1.5 rounded mt-0.5 break-words">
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
