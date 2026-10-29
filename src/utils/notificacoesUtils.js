/**
 * Utilitários para regras de prazo, formatação e status visual
 * do Sistema de Notificações de Parada de Rede (N.P.)
 */

/**
 * Formata data no formato DD/MM/AAAA às HH:mm
 */
export function formatarDataHora(isoString) {
  if (!isoString) return "-";
  try {
    const data = new Date(isoString);
    if (isNaN(data.getTime())) return "-";
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const ano = data.getFullYear();
    const hora = String(data.getHours()).padStart(2, "0");
    const min = String(data.getMinutes()).padStart(2, "0");
    return `${dia}/${mes}/${ano} às ${hora}:${min}`;
  } catch {
    return "-";
  }
}

/**
 * Formata data e hora de forma compacta para tabelas NOC sem quebra lateral
 */
export function formatarDataHoraCurta(isoString) {
  if (!isoString) return { data: "-", hora: "", full: "-" };
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return { data: "-", hora: "", full: "-" };
    const dia = String(d.getDate()).padStart(2, "0");
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const ano = d.getFullYear();
    const hora = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return {
      data: `${dia}/${mes}`,
      hora: `${hora}:${min}`,
      full: `${dia}/${mes}/${ano} às ${hora}:${min}`,
    };
  } catch {
    return { data: "-", hora: "", full: "-" };
  }
}

/**
 * Converte data para input datetime-local (YYYY-MM-DDTHH:mm) no fuso local
 */
export function toInputDateTime(date = new Date()) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, "0");
  const ano = d.getFullYear();
  const mes = pad(d.getMonth() + 1);
  const dia = pad(d.getDate());
  const hora = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${ano}-${mes}-${dia}T${hora}:${min}`;
}

/**
 * Calcula o estado visual do prazo da notificação:
 * - 'encerrada': se o status no banco for 'encerrada'
 * - 'expirado': se ativa e a previsão já foi ultrapassada
 * - 'no_prazo': se ativa e a previsão ainda não foi ultrapassada
 */
export function calcularStatusPrazo(notificacao, dataReferencia = new Date()) {
  if (!notificacao) return { tipo: "desconhecido", label: "Indefinido" };

  if (notificacao.status === "encerrada") {
    return {
      tipo: "encerrada",
      label: "Encerrada",
      isExpirada: false,
      isEncerrada: true,
      color: "text-slate-400",
      bgBadge: "bg-slate-800/80 text-slate-300 border-slate-700/60",
      borderCard: "border-slate-800",
      tempoTexto: "Finalizada",
    };
  }

  const agora = dataReferencia instanceof Date ? dataReferencia.getTime() : new Date(dataReferencia).getTime();
  const previsao = new Date(notificacao.previsao_normalizacao).getTime();
  const diffMs = previsao - agora;

  if (diffMs <= 0) {
    // Expirada
    const atrasoMs = Math.abs(diffMs);
    const minutos = Math.floor(atrasoMs / 60000);
    const horas = Math.floor(minutos / 60);
    const minRestantes = minutos % 60;
    const tempoTexto = horas > 0 ? `Expirada há ${horas}h ${minRestantes}m` : `Expirada há ${minutos}min`;

    return {
      tipo: "expirado",
      label: "Expirada",
      isExpirada: true,
      isEncerrada: false,
      color: "text-red-400",
      bgBadge: "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse",
      borderCard: "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)]",
      tempoTexto,
      diffMs,
    };
  }

  // No prazo
  const minutos = Math.floor(diffMs / 60000);
  const horas = Math.floor(minutos / 60);
  const minRestantes = minutos % 60;
  const tempoTexto = horas > 0 ? `Resta ${horas}h ${minRestantes}m` : `Resta ${minutos}min`;

  return {
    tipo: "no_prazo",
    label: "No Prazo",
    isExpirada: false,
    isEncerrada: false,
    color: "text-emerald-400",
    bgBadge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    borderCard: "border-emerald-500/30 hover:border-primary/50",
    tempoTexto,
    diffMs,
  };
}

/**
 * Gera texto padrão para comunicação no WhatsApp / NOC
 */
export function formatarTextoNotificacaoParaCopia(notificacao) {
  if (!notificacao) return "";

  const motivoNome = notificacao.motivos_parada?.nome || notificacao.motivo || "Não informado";
  const num = notificacao.numero ? `#${notificacao.numero}` : "S/N";
  const inicio = formatarDataHora(notificacao.data_hora_parada);
  const previsao = formatarDataHora(notificacao.previsao_normalizacao);
  const statusPrazo = calcularStatusPrazo(notificacao);

  let cabecalho = "⚠️ NOTIFICAÇÃO DE PARADA DE REDE (N.P.)";
  if (notificacao.status === "encerrada") {
    cabecalho = "✅ SERVIÇO NORMALIZADO - PARADA ENCERRADA";
  } else if (statusPrazo.isExpirada) {
    cabecalho = "🚨 ALERTA: PARADA DE REDE EM ATRASO (N.P.)";
  }

  let texto = `${cabecalho}\n\n`;
  texto += `Identificador: N.P. ${num}\n`;
  texto += `Motivo: ${motivoNome}\n`;
  texto += `Clientes afetados: ${notificacao.clientes_afetados != null ? Number(notificacao.clientes_afetados).toLocaleString("pt-BR") : "Não informado"}\n`;
  texto += `Início da parada: ${inicio}\n`;
  texto += `Previsão de normalização: ${previsao}\n`;
  texto += `Status: ${notificacao.status === "encerrada" ? "Encerrada" : statusPrazo.label.toUpperCase()}\n`;

  if (notificacao.status === "encerrada") {
    if (notificacao.encerrada_em) {
      texto += `Encerrada em: ${formatarDataHora(notificacao.encerrada_em)}\n`;
    }
    if (notificacao.descricao_normalizacao) {
      texto += `\nNormalização:\n${notificacao.descricao_normalizacao}\n`;
    }
  }

  texto += `\nDescrição / Impacto:\n${notificacao.descricao}\n`;

  return texto;
}
