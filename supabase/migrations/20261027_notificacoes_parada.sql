-- ==============================================================================
-- MIGRATION: Notificações de Parada de Rede (N.P.)
-- Data: 2026-10-27
-- Descrição: Tabelas, triggers, funções RPC e políticas RLS para gestão de
--            notificações de interrupção de rede para provedores de internet.
-- ==============================================================================

-- 1. EXTENSÃO UUID (Geralmente ativa por padrão no Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TABELA: motivos_parada
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.motivos_parada (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL UNIQUE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Inserir motivos padrão (ignora se já existirem)
INSERT INTO public.motivos_parada (nome, ativo) VALUES
    ('Manutenção preventiva', TRUE),
    ('Manutenção corretiva', TRUE),
    ('Rompimento de fibra óptica', TRUE),
    ('Falha em equipamento', TRUE),
    ('Falha de energia', TRUE),
    ('Problema de infraestrutura', TRUE),
    ('Intervenção de terceiros', TRUE),
    ('Atualização ou configuração de equipamentos', TRUE),
    ('Outros', TRUE)
ON CONFLICT (nome) DO NOTHING;

-- ==============================================================================
-- 3. SEQUENCE PARA NÚMERO SEQUENCIAL DA N.P.
-- ==============================================================================
CREATE SEQUENCE IF NOT EXISTS public.notificacoes_parada_numero_seq START WITH 1001;

-- ==============================================================================
-- 4. TABELA: notificacoes_parada
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.notificacoes_parada (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero BIGINT NOT NULL DEFAULT nextval('public.notificacoes_parada_numero_seq'::regclass) UNIQUE,
    data_hora_parada TIMESTAMPTZ NOT NULL,
    descricao TEXT NOT NULL,
    motivo_id UUID REFERENCES public.motivos_parada(id) ON DELETE SET NULL,
    previsao_normalizacao TIMESTAMPTZ NOT NULL,
    clientes_afetados INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa', 'encerrada')),
    encerrada_em TIMESTAMPTZ NULL,
    criada_por UUID NULL,
    encerrada_por UUID NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Garante que a coluna exista mesmo se a tabela já tiver sido criada antes
ALTER TABLE public.notificacoes_parada 
ADD COLUMN IF NOT EXISTS clientes_afetados INTEGER NOT NULL DEFAULT 0;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_notificacoes_parada_status ON public.notificacoes_parada(status);
CREATE INDEX IF NOT EXISTS idx_notificacoes_parada_previsao ON public.notificacoes_parada(previsao_normalizacao);
CREATE INDEX IF NOT EXISTS idx_notificacoes_parada_numero ON public.notificacoes_parada(numero);
CREATE INDEX IF NOT EXISTS idx_notificacoes_parada_motivo ON public.notificacoes_parada(motivo_id);

-- ==============================================================================
-- 5. TABELA: historico_previsoes_parada
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.historico_previsoes_parada (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notificacao_id UUID NOT NULL REFERENCES public.notificacoes_parada(id) ON DELETE CASCADE,
    previsao_anterior TIMESTAMPTZ NULL,
    nova_previsao TIMESTAMPTZ NOT NULL,
    alterada_por UUID NULL,
    alterada_em TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    observacao TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_historico_notificacao_id ON public.historico_previsoes_parada(notificacao_id);
CREATE INDEX IF NOT EXISTS idx_historico_alterada_em ON public.historico_previsoes_parada(alterada_em DESC);

-- ==============================================================================
-- 6. TRIGGER PARA ATUALIZAR 'updated_at'
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_timestamp_notificacoes ON public.notificacoes_parada;
CREATE TRIGGER trigger_set_timestamp_notificacoes
    BEFORE UPDATE ON public.notificacoes_parada
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 7. FUNÇÃO RPC: atualizar_previsao_parada
-- Garante atomicidade na atualização de previsão e inserção no histórico
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.atualizar_previsao_parada(
    p_notificacao_id UUID,
    p_nova_previsao TIMESTAMPTZ,
    p_observacao TEXT DEFAULT NULL,
    p_alterada_por UUID DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_previsao_anterior TIMESTAMPTZ;
    v_status TEXT;
    v_resultado JSONB;
BEGIN
    -- Obter a notificação e travar a linha para update
    SELECT previsao_normalizacao, status
    INTO v_previsao_anterior, v_status
    FROM public.notificacoes_parada
    WHERE id = p_notificacao_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Notificação de Parada não encontrada (ID: %)', p_notificacao_id;
    END IF;

    IF v_status = 'encerrada' THEN
        RAISE EXCEPTION 'Não é possível alterar a previsão de uma notificação já encerrada';
    END IF;

    -- 1. Atualizar a previsão na tabela principal
    UPDATE public.notificacoes_parada
    SET previsao_normalizacao = p_nova_previsao,
        updated_at = timezone('utc'::text, now())
    WHERE id = p_notificacao_id;

    -- 2. Registrar no histórico de previsões
    INSERT INTO public.historico_previsoes_parada (
        notificacao_id,
        previsao_anterior,
        nova_previsao,
        alterada_por,
        alterada_em,
        observacao
    ) VALUES (
        p_notificacao_id,
        v_previsao_anterior,
        p_nova_previsao,
        p_alterada_por,
        timezone('utc'::text, now()),
        p_observacao
    );

    v_resultado := jsonb_build_object(
        'success', TRUE,
        'notificacao_id', p_notificacao_id,
        'previsao_anterior', v_previsao_anterior,
        'nova_previsao', p_nova_previsao
    );

    RETURN v_resultado;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.motivos_parada ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificacoes_parada ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_previsoes_parada ENABLE ROW LEVEL SECURITY;

-- Políticas para motivos_parada (leitura liberada para autenticados e anônimos; escrita para autenticados)
DROP POLICY IF EXISTS "Leitura de motivos_parada" ON public.motivos_parada;
CREATE POLICY "Leitura de motivos_parada"
    ON public.motivos_parada FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Escrita de motivos_parada" ON public.motivos_parada;
CREATE POLICY "Escrita de motivos_parada"
    ON public.motivos_parada FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Políticas para notificacoes_parada
DROP POLICY IF EXISTS "Leitura de notificacoes_parada" ON public.notificacoes_parada;
CREATE POLICY "Leitura de notificacoes_parada"
    ON public.notificacoes_parada FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Insercao de notificacoes_parada" ON public.notificacoes_parada;
CREATE POLICY "Insercao de notificacoes_parada"
    ON public.notificacoes_parada FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Atualizacao de notificacoes_parada" ON public.notificacoes_parada;
CREATE POLICY "Atualizacao de notificacoes_parada"
    ON public.notificacoes_parada FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Políticas para historico_previsoes_parada
DROP POLICY IF EXISTS "Leitura de historico_previsoes_parada" ON public.historico_previsoes_parada;
CREATE POLICY "Leitura de historico_previsoes_parada"
    ON public.historico_previsoes_parada FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Insercao de historico_previsoes_parada" ON public.historico_previsoes_parada;
CREATE POLICY "Insercao de historico_previsoes_parada"
    ON public.historico_previsoes_parada FOR INSERT
    TO authenticated
    WITH CHECK (true);
