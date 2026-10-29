import { useState, useEffect } from "react";
import { X, History, Clock, Loader2, ArrowRight } from "lucide-react";
import { formatarDataHora } from "../../utils/notificacoesUtils";
import { buscarHistoricoPrevisoes } from "../../services/notificacoesParadaService";

export default function HistoricoPrevisoesModal({
  isOpen,
  onClose,
  notificacao,
}) {
  const [historico, setHistorico] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && notificacao?.id) {
      carregarHistorico();
    }
  }, [isOpen, notificacao]);

  const carregarHistorico = async () => {
    try {
      setIsLoading(true);
      const data = await buscarHistoricoPrevisoes(notificacao.id);
      setHistorico(data);
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !notificacao) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-[#0b101b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 text-primary rounded-xl">
              <History size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Histórico de Previsões da N.P. #{notificacao.numero}
              </h3>
              <p className="text-xs text-white/50">
                Registro de todas as alterações e justificativas
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden custom-scrollbar flex-1 space-y-4 w-full">
          {/* Status Inicial */}
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-white/60">
              <span className="font-semibold text-white/80">Início da Parada:</span>
              <span>{formatarDataHora(notificacao.data_hora_parada)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-white/60">
              <span className="font-semibold text-white/80">Previsão Vigente:</span>
              <span className="font-mono text-primary font-bold">
                {formatarDataHora(notificacao.previsao_normalizacao)}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-white/50 text-sm">
              <Loader2 size={24} className="animate-spin text-primary" />
              <span>Buscando histórico...</span>
            </div>
          ) : historico.length === 0 ? (
            <div className="text-center py-8 text-white/40 text-sm">
              Esta notificação ainda não teve nenhuma prorrogação de prazo.
            </div>
          ) : (
            <div className="relative pl-6 border-l-2 border-primary/30 space-y-5 my-2">
              {historico.map((item, idx) => (
                <div key={item.id} className="relative">
                  {/* Ponto da Timeline */}
                  <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-primary border-4 border-[#0b101b] shadow-md shadow-primary/50" />

                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span className="font-medium text-white/70 flex items-center gap-1">
                        <Clock size={12} /> Alteração #{historico.length - idx}
                      </span>
                      <span>{formatarDataHora(item.alterada_em)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs flex-wrap">
                      <span className="text-white/50">
                        {item.previsao_anterior
                          ? formatarDataHora(item.previsao_anterior)
                          : "Previsão inicial"}
                      </span>
                      <ArrowRight size={13} className="text-primary shrink-0" />
                      <span className="font-mono font-semibold text-emerald-400">
                        {formatarDataHora(item.nova_previsao)}
                      </span>
                    </div>

                    {item.observacao && (
                      <div className="text-xs text-white/80 bg-black/40 p-2.5 rounded-lg border border-white/5 italic break-words">
                        "{item.observacao}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 flex justify-end bg-white/5">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
