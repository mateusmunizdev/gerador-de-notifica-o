import { useState, useCallback } from "react";
import { supabase } from "../utils/supabase";

export function useSupabase(tableName) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Inserir registro
    const insertRecord = useCallback(async (data) => {
        setLoading(true);
        setError(null);

        try {
            const payload = {
                titulo: data.titulo,
                tipo_ocorrencia: data.tipo_ocorrencia,
                setor_id: data.setor_id,
                protocolo: data.protocolo,
                aberto_por: data.aberto_por,
                prazo_inicial: data.prazo_inicial,
                clientes_afetados: data.clientes_afetados,
                data_abertura: data.data_abertura || new Date().toISOString(),
                status: "ativo",
                nivel_atual: 0,
            };

            const { data: response, error: supabaseError } = await supabase
                .from(tableName)
                .insert([payload])
                .select();

            if (supabaseError) throw supabaseError;

            return response;
        } catch (err) {
            setError(err.message);
            console.error("Erro na inserção:", err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [tableName]);

    // Buscar registros
    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const { data: response, error: supabaseError } = await supabase
                .from(tableName)
                .select(`
                    *,
                    usuarios:aberto_por (
                        nome,
                        email
                    ),
                    setores:setor_id(
                        sigla,
                        nome
                    )
                `)
                .order("created_at", { ascending: false });

            if (supabaseError) throw supabaseError;

            return response;
        } catch (err) {
            setError(err.message);
            console.error("Erro na busca:", err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [tableName]);



    const fetchEscalonamento = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const { data: response, error: supabaseError } = await supabase
                .from("destinatarios_escalonamento")
                .select(`
                    *,
                    cargos (
                        nome,
                        hora_limite,
                        nivel
                    ),
                    setores:setor_id(
                        sigla,
                        nome
                    )
                `)
                .order("created_at", { ascending: true });

            if (supabaseError) throw supabaseError;

            return response;
        } catch (err) {
            setError(err.message);
            console.error("Erro na busca:", err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [tableName]);



    // Atualizar registro
    const updateRecord = useCallback(async (id, data) => {
        setLoading(true);
        setError(null);

        try {
            const { data: response, error: supabaseError } = await supabase
                .from(tableName)
                .update(data)
                .eq("id", id)
                .select();

            if (supabaseError) throw supabaseError;

            return response;
        } catch (err) {
            setError(err.message);
            console.error("Erro na atualização:", err);
            return null;
        } finally {
            setLoading(false);
        }
    }, [tableName]);

    return {
        insertRecord,
        updateRecord,
        fetchRecords,
        fetchEscalonamento,
        loading,
        error,
    };
}