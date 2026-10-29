import { useState, useEffect } from "react";
import { X, Calendar, Edit3, FileText, Loader2, Users, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import { toInputDateTime } from "../../utils/notificacoesUtils";
import { editarNotificacao } from "../../services/notificacoesParadaService";

export default function EditarNotificacaoModal({
  isOpen,
  onClose,
  notificacao,
  motivos = [],
  onSuccess,
}) {
  const [dataHoraParada, setDataHoraParada] = useState("");
  const [motivoId, setMotivoId] = useState("");
  const [clientesAfetados, setClientesAfetados] = useState("");
  const [descricao, setDescricao] = useState("");
  const [descricaoNormalizacao, setDescricaoNormalizacao] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && notificacao) {
      setDataHoraParada(
        notificacao.data_hora_parada
          ? toInputDateTime(new Date(notificacao.data_hora_parada))
          : ""
      );
      setMotivoId(notificacao.motivo_id || "");
      setClientesAfetados(
        notificacao.clientes_afetados != null
          ? String(notificacao.clientes_afetados)
          : "0"
      );
      setDescricao(notificacao.descricao || "");
      setDescricaoNormalizacao(notificacao.descricao_normalizacao || "");
    }
  }, [isOpen, notificacao]);

  if (!isOpen || !notificacao) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!descricao.trim()) {
      toast.error("Informe a descrição da parada");
      return;
    }

    if (notificacao.status === "encerrada" && !descricaoNormalizacao.trim()) {
      toast.error("A descrição de normalização é obrigatória para notificações encerradas");
      return;
    }

    try {
      setIsSubmitting(true);
      await editarNotificacao({
        id: notificacao.id,
        data_hora_parada: dataHoraParada ? new Date(dataHoraParada).toISOString() : undefined,
        motivo_id: motivoId || null,
        clientes_afetados: Number(clientesAfetados) || 0,
        descricao: descricao.trim(),
        descricao_normalizacao: notificacao.status === "encerrada" ? descricaoNormalizacao.trim() : undefined,
      });

      toast.success(`N.P. #${notificacao.numero} atualizada com sucesso!`);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao atualizar notificação: " + (err.message || "Tente novamente"));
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

      <div className="relative w-full max-w-xl bg-[#0b101b] border border-primary/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] z-10 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-gradient-to-r from-primary/10 via-transparent to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/20 text-primary border border-primary/30">
              <Edit3 size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Editar Notificação de Parada
              </h3>
              <p className="text-xs text-white/50">
                N.P. #{notificacao.numero} — Ajuste de informações cadastrais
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
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4 custom-scrollbar flex-1 w-full">
          {/* Início da Parada */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
              <Calendar size={14} className="text-primary" />
              Data e Hora do Início
            </label>
            <div className="relative flex items-center">
              <input
                type="datetime-local"
                value={dataHoraParada}
                onChange={(e) => setDataHoraParada(e.target.value)}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                required
                className="w-full bg-black/40 border border-white/15 rounded-lg pl-3 pr-10 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer input-picker-custom"
              />
              <div className="absolute right-3 pointer-events-none text-white/90 flex items-center justify-center">
                <Calendar size={17} className="text-white drop-shadow-sm" />
              </div>
            </div>
          </div>

          {/* Motivo e Clientes Afetados */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <FileText size={14} className="text-primary" />
                Motivo da Parada
              </label>
              <select
                value={motivoId}
                onChange={(e) => setMotivoId(e.target.value)}
                className="w-full bg-[#050914] border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer"
              >
                {motivos.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#0b101b]">
                    {m.nome}
                  </option>
                ))}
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
                className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Descrição */}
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
              className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors resize-y min-h-[54px]"
            />
          </div>

          {/* Se estiver encerrada, exibe campo para editar Descrição da Normalização */}
          {notificacao.status === "encerrada" && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                <FileText size={14} className="text-emerald-400" />
                Descrição da Normalização <span className="text-red-400 font-bold">*</span>
              </label>
              <textarea
                rows={2}
                value={descricaoNormalizacao}
                onChange={(e) => setDescricaoNormalizacao(e.target.value)}
                placeholder="Descrição do procedimento técnico efetuado..."
                required
                className="w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors resize-y min-h-[54px]"
              />
            </div>
          )}

          {/* Dica */}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-xs text-white/50">
            ℹ️ <strong className="text-primary font-semibold">Nota:</strong> Para alterar a previsão de normalização, utilize a opção <em>"Prorrogar Previsão"</em> na lista para registrar a justificativa no histórico de auditoria.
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
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-primary/80 text-white text-sm font-semibold transition-all shadow-lg shadow-primary/25 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Salvar Alterações
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
