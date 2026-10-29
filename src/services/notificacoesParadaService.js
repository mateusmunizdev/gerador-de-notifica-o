import { supabase } from "../utils/supabase";

/**
 * Serviço de integração com o Supabase para Notificações de Parada de Rede (N.P.)
 */

/**
 * Busca todos os motivos de parada ativos
 */
export async function buscarMotivosAtivos() {
  const { data, error } = await supabase
    .from("motivos_parada")
    .select("id, nome, ativo")
    .eq("ativo", true)
    .order("nome", { ascending: true });

  if (error) {
    console.error("Erro ao buscar motivos de parada:", error);
    throw error;
  }

  return data || [];
}

/**
 * Busca notificações ativas.
 * Traz o relacionamento com motivos_parada.
 */
export async function buscarNotificacoesAtivas() {
  const { data, error } = await supabase
    .from("notificacoes_parada")
    .select(`
      id,
      numero,
      data_hora_parada,
      descricao,
      motivo_id,
      previsao_normalizacao,
      clientes_afetados,
      status,
      encerrada_em,
      criada_por,
      created_at,
      updated_at,
      motivos_parada (
        id,
        nome
      )
    `)
    .eq("status", "ativa")
    .order("previsao_normalizacao", { ascending: true });

  if (error) {
    console.error("Erro ao buscar notificações ativas:", error);
    throw error;
  }

  // Ordenação inteligente: expiradas primeiro, seguidas pelas de previsão mais próxima
  const agora = Date.now();
  const formatados = (data || []).sort((a, b) => {
    const prevA = new Date(a.previsao_normalizacao).getTime();
    const prevB = new Date(b.previsao_normalizacao).getTime();
    const expiradaA = prevA <= agora;
    const expiradaB = prevB <= agora;

    // Se uma estiver expirada e a outra não, a expirada vem primeiro
    if (expiradaA && !expiradaB) return -1;
    if (!expiradaA && expiradaB) return 1;

    // Ambas expiradas: a que expirou há mais tempo tem prioridade de atenção
    if (expiradaA && expiradaB) return prevA - prevB;

    // Ambas no prazo: a mais próxima de vencer vem primeiro
    return prevA - prevB;
  });

  return formatados;
}

/**
 * Busca notificações encerradas (ordena pelas mais recentemente finalizadas)
 */
export async function buscarNotificacoesEncerradas() {
  // Tentar primeiro com a coluna descricao_normalizacao
  const res = await supabase
    .from("notificacoes_parada")
    .select(`
      id,
      numero,
      data_hora_parada,
      descricao,
      motivo_id,
      previsao_normalizacao,
      clientes_afetados,
      status,
      encerrada_em,
      descricao_normalizacao,
      criada_por,
      encerrada_por,
      created_at,
      updated_at,
      motivos_parada (
        id,
        nome
      )
    `)
    .eq("status", "encerrada")
    .order("encerrada_em", { ascending: false });

  if (!res.error) {
    return res.data || [];
  }

  // Fallback caso a coluna ainda não exista na tabela do Supabase
  const fallback = await supabase
    .from("notificacoes_parada")
    .select(`
      id,
      numero,
      data_hora_parada,
      descricao,
      motivo_id,
      previsao_normalizacao,
      clientes_afetados,
      status,
      encerrada_em,
      criada_por,
      encerrada_por,
      created_at,
      updated_at,
      motivos_parada (
        id,
        nome
      )
    `)
    .eq("status", "encerrada")
    .order("encerrada_em", { ascending: false });

  if (fallback.error) {
    console.error("Erro ao buscar notificações encerradas:", fallback.error);
    throw fallback.error;
  }

  return fallback.data || [];
}

/**
 * Cadastra uma nova notificação de parada
 */
export async function criarNotificacao({
  data_hora_parada,
  descricao,
  motivo_id,
  previsao_normalizacao,
  clientes_afetados = 0,
  criada_por = null,
}) {
  const { data, error } = await supabase
    .from("notificacoes_parada")
    .insert([
      {
        data_hora_parada,
        descricao,
        motivo_id,
        previsao_normalizacao,
        clientes_afetados: Number(clientes_afetados) || 0,
        status: "ativa",
        criada_por,
      },
    ])
    .select(`
      *,
      motivos_parada (id, nome)
    `)
    .single();

  if (error) {
    console.error("Erro ao criar notificação de parada:", error);
    throw error;
  }

  return data;
}

/**
 * Edita dados cadastrais da notificação (descrição, motivo, clientes afetados, data de início)
 */
export async function editarNotificacao({
  id,
  descricao,
  motivo_id,
  clientes_afetados,
  data_hora_parada,
  descricao_normalizacao,
}) {
  const updateData = {
    descricao: descricao.trim(),
    motivo_id: motivo_id || null,
    clientes_afetados: Number(clientes_afetados) || 0,
    updated_at: new Date().toISOString(),
  };

  if (data_hora_parada) {
    updateData.data_hora_parada = data_hora_parada;
  }

  if (descricao_normalizacao !== undefined) {
    updateData.descricao_normalizacao = descricao_normalizacao ? descricao_normalizacao.trim() : null;
  }

  const { data, error } = await supabase
    .from("notificacoes_parada")
    .update(updateData)
    .eq("id", id)
    .select(`
      *,
      motivos_parada (id, nome)
    `)
    .single();

  if (error) {
    console.error("Erro ao editar notificação:", error);
    throw error;
  }

  return data;
}

/**
 * Atualiza a previsão vigente e salva o registro no histórico de previsões.
 * Utiliza preferencialmente a função RPC atômica do banco, com fallback client-side seguro.
 */
export async function atualizarPrevisaoNotificacao({
  notificacaoId,
  previsaoAnterior,
  novaPrevisao,
  observacao = null,
  alteradaPor = null,
}) {
  // 1. Tentar via RPC no Supabase
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc("atualizar_previsao_parada", {
      p_notificacao_id: notificacaoId,
      p_nova_previsao: novaPrevisao,
      p_observacao: observacao,
      p_alterada_por: alteradaPor,
    });

    if (!rpcError) {
      return rpcData;
    }
    console.warn("RPC atualizar_previsao_parada não disponível, usando fallback transacional client-side:", rpcError);
  } catch (err) {
    console.warn("Falha ao chamar RPC:", err);
  }

  // Fallback: 1. Atualizar registro em notificacoes_parada
  const { error: updateError } = await supabase
    .from("notificacoes_parada")
    .update({
      previsao_normalizacao: novaPrevisao,
      updated_at: new Date().toISOString(),
    })
    .eq("id", notificacaoId);

  if (updateError) {
    console.error("Erro ao atualizar previsão no fallback:", updateError);
    throw updateError;
  }

  // 2. Inserir histórico
  const { error: histError } = await supabase
    .from("historico_previsoes_parada")
    .insert([
      {
        notificacao_id: notificacaoId,
        previsao_anterior: previsaoAnterior,
        nova_previsao: novaPrevisao,
        alterada_por: alteradaPor,
        observacao,
        alterada_em: new Date().toISOString(),
      },
    ]);

  if (histError) {
    console.error("Erro ao registrar no histórico de previsões:", histError);
    // Não interrompe caso o update principal já tenha tido sucesso, mas reporta
  }

  return { success: true };
}

/**
 * Busca o histórico de alterações de previsão de uma notificação
 */
export async function buscarHistoricoPrevisoes(notificacaoId) {
  const { data, error } = await supabase
    .from("historico_previsoes_parada")
    .select("*")
    .eq("notificacao_id", notificacaoId)
    .order("alterada_em", { ascending: false });

  if (error) {
    console.error("Erro ao buscar histórico de previsões:", error);
    throw error;
  }

  return data || [];
}

/**
 * Encerra uma notificação de parada
 */
export async function encerrarNotificacao({
  notificacaoId,
  encerradaPor = null,
  descricaoNormalizacao,
}) {
  const agoraISO = new Date().toISOString();

  const { data, error } = await supabase
    .from("notificacoes_parada")
    .update({
      status: "encerrada",
      encerrada_em: agoraISO,
      encerrada_por: encerradaPor,
      descricao_normalizacao: (descricaoNormalizacao || "").trim(),
      updated_at: agoraISO,
    })
    .eq("id", notificacaoId)
    .select()
    .single();

  if (error) {
    console.error("Erro ao encerrar notificação:", error);
    throw error;
  }

  return data;
}
