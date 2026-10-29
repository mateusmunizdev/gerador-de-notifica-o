-- ==============================================================================
-- Migration: Adicionar coluna 'descricao_normalizacao' na tabela notificacoes_parada
-- Executar no Supabase SQL Editor para suportar a descrição detalhada do encerramento
-- ==============================================================================

ALTER TABLE public.notificacoes_parada 
ADD COLUMN IF NOT EXISTS descricao_normalizacao TEXT NULL;
