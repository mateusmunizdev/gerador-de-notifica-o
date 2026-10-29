import { useState, useEffect } from "react";
import { X, Calendar, Clock, AlertTriangle, FileText, Loader2, Sparkles, Users } from "lucide-react";
import { toast } from "react-toastify";
import { toInputDateTime } from "../../utils/notificacoesUtils";
import { criarNotificacao } from "../../services/notificacoesParadaService";

export default function NovaNotificacaoModal({
  isOpen,
  onClose,
  motivos = [],
  usuarioId = null,
  onSuccess,
}) {
  const [dataHoraParada, setDataHoraParada] = useState("");
  const [previsaoNormalizacao, setPrevisaoNormalizacao] = useState("");
  const [motivoId, setMotivoId] = useState("");
  const [clientesAfetados, setClientesAfetados] = useState("");
  const [descricao, setDescricao] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inicializa datas com horário atual e previsão padrão (+2 horas)
  useEffect(() => {
    if (isOpen) {
      const agora = new Date();
      setDataHoraParada(toInputDateTime(agora));

      const duasHoras = new Date(agora.getTime() + 2 * 60 * 60 * 1000);
      setPrevisaoNormalizacao(toInputDateTime(duasHoras));

      setDescricao("");
      setClientesAfetados("");
      if (motivos.length > 0 && !motivoId) {
        setMotivoId(motivos[0].id);
      }
    }
  }, [isOpen, motivos]);

  if (!isOpen) return null;

  // Atalhos para somar horas na previsão
  const adicionarHorasPrevisao = (horas) => {
    const base = dataHoraParada ? new Date(dataHoraParada) : new Date();
    const nova = new Date(base.getTime() + horas * 60 * 60 * 1000);
    setPrevisaoNormalizacao(toInputDateTime(nova));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!dataHoraParada) {
      toast.error("Informe a data e hora da parada");
      return;
    }
    if (!previsaoNormalizacao) {
      toast.error("Informe a previsão de normalização");
      return;
    }
    if (!descricao.trim()) {
      toast.error("Descreva a parada ou regiões afetadas");
      return;
    }

    const dataParadaObj = new Date(dataHoraParada);
    const dataPrevisaoObj = new Date(previsaoNormalizacao);

    if (dataPrevisaoObj <= dataParadaObj) {
      toast.warning("Atenção: A previsão de normalização deve ser posterior ao início da parada.");
    }

    try {
      setIsSubmitting(true);
      await criarNotificacao({
        data_hora_parada: dataParadaObj.toISOString(),
        previsao_normalizacao: dataPrevisaoObj.toISOString(),
        motivo_id: motivoId || null,
        clientes_afetados: Number(clientesAfetados) || 0,
        descricao: descricao.trim(),
        criada_por: usuarioId,
      });

      toast.success("Notificação de Parada registrada com sucesso!");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao registrar notificação: " + (err.message || "Tente novamente"));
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

      <div className="relative w-full max-w-2xl bg-[#0b101b] border border-primary/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] z-10">
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-gradient-to-r from-primary/10 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/20 text-primary border border-primary/30">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Nova Notificação de Parada (N.P.)
              </h2>
              <p className="text-xs text-white/50">
                Registre uma ocorrência de interrupção ou manutenção na rede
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-5 custom-scrollbar flex-1 w-full">
          {/* Linha 1: Início da parada e Previsão */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <Calendar size={14} className="text-primary" />
                Data e Hora da Parada
              </label>
              <div className="relative flex items-center">
                <input
                  type="datetime-local"
                  value={dataHoraParada}
                  onChange={(e) => setDataHoraParada(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  required
                  className="w-full bg-black/40 border border-white/15 rounded-lg pl-3 pr-10 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer input-picker-custom"
                />
                <div className="absolute right-3 pointer-events-none text-white/90 flex items-center justify-center">
                  <Calendar size={17} className="text-white drop-shadow-sm" />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDataHoraParada(toInputDateTime(new Date()))}
                className="text-[11px] text-primary/80 hover:text-primary mt-1 inline-block cursor-pointer font-medium"
              >
                Definir agora
              </button>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <Clock size={14} className="text-primary" />
                Previsão de Normalização
              </label>
              <div className="relative flex items-center">
                <input
                  type="datetime-local"
                  value={previsaoNormalizacao}
                  onChange={(e) => setPrevisaoNormalizacao(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  required
                  className="w-full bg-black/40 border border-white/15 rounded-lg pl-3 pr-10 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer input-picker-custom"
                />
                <div className="absolute right-3 pointer-events-none text-white/90 flex items-center justify-center">
                  <Clock size={17} className="text-white drop-shadow-sm" />
                </div>
              </div>
              {/* Atalhos de Previsão */}
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <span className="text-[10px] text-white/40 flex items-center gap-1">
                  <Sparkles size={11} /> Atalhos:
                </span>
                {[1, 2, 4, 8].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => adicionarHorasPrevisao(h)}
                    className="text-[10px] px-2 py-0.5 rounded bg-white/5 hover:bg-primary/20 text-white/70 hover:text-primary border border-white/10 transition-colors cursor-pointer"
                  >
                    +{h}h
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Linha 2: Motivo e Clientes Afetados */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <FileText size={14} className="text-primary" />
                Motivo da Parada
              </label>
              <select
                value={motivoId}
                onChange={(e) => setMotivoId(e.target.value)}
                className="w-full bg-[#050914] border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer"
              >
                {motivos.length === 0 ? (
                  <option value="">Carregando motivos...</option>
                ) : (
                  motivos.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#0b101b]">
                      {m.nome}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <Users size={14} className="text-primary" />
                Clientes Afetados
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Ex.: 250"
                value={clientesAfetados}
                onChange={(e) => setClientesAfetados(e.target.value)}
                className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-white/30"
              />
            </div>
          </div>

          {/* Linha 3: Descrição da Parada */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
              <FileText size={14} className="text-primary" />
              Descrição do Problema / Regiões Afetadas
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: VARJOTA - SETOR A.B - INDISPONIVEL"
              required
              className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors resize-y min-h-[54px] placeholder:text-white/30"
            />
          </div>

          {/* Dica técnica */}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-xs text-white/60">
            💡 <strong className="text-primary">Dica:</strong> Uma vez registrada, a N.P. receberá um número sequencial automático e o monitoramento de prazo iniciará imediatamente.
          </div>

          {/* Botões do Rodapé */}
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
                  Registrando...
                </>
              ) : (
                "Criar Notificação"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
