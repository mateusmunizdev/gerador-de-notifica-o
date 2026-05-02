import { useState, useEffect } from "react";
import { Input, Select } from "./ui/Input.jsx";
import ButtonPrimary from "./ui/Button.jsx";
import { X } from "lucide-react";
import { useSupabase } from "../hooks/useSupabase";
import { toast } from "react-toastify";
import { supabase } from "../utils/supabase";

const FormEdit = ({ editOpen, setEditOpen, card }) => {
  const [titulo, setTitulo] = useState("");
  const [protocolo, setProtocolo] = useState("");
  const [setor, setSetor] = useState("");
  const [clientesAfetados, setClientesAfetados] = useState("");
  const [tipoOcorrencia, setTipoOcorrencia] = useState("");

  const { updateRecord, loading } = useSupabase("chamados");

  useEffect(() => {
    if (editOpen && card) {
      setTitulo(card.titulo || "");
      setProtocolo(card.protocolo || "");
      setSetor(card.setor_id || "");
      setClientesAfetados(card.clientes_afetados || "");
      setTipoOcorrencia(card.tipo_ocorrencia || "");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [editOpen, card]);

  const tiposOcorrencia = [
    { value: "Corretiva", label: "Corretiva" },
    { value: "Preventiva", label: "Preventiva" },
  ];

  const tipoSetor = [
    {
      value: "34d61a65-e3b7-4b0f-9252-d9f8f284cdd7",
      label: "Externa (NE)",
    },
    {
      value: "542e1e81-48c6-437e-8b61-f49789cda928",
      label: "Externa (NO)",
    },
    {
      value: "71f3e18d-4bd6-4b59-afa9-b3e46e117784",
      label: "Interna (NE)",
    },
    {
      value: "3ac3a16c-825d-473e-b3fd-c8afe328e43f",
      label: "Interna (NO)",
    },
    {
      value: "8ca56bc3-7937-429f-a3e8-566f6f5a8ec7",
      label: "NOC",
    },
  ];

  async function handleSubmit(e) {
    e.preventDefault();

    if (!titulo.trim()) {
      toast.error("Informe o título");
      return;
    }

    if (!protocolo.trim()) {
      toast.error("Informe o protocolo");
      return;
    }

    if (!setor) {
      toast.error("Selecione um setor");
      return;
    }

    const editData = {
      titulo,
      protocolo,
      setor_id: setor,
      clientes_afetados: clientesAfetados,
      tipo_ocorrencia: tipoOcorrencia,
      updated_at: new Date().toISOString(),
    };

    const resultado = await updateRecord(card.id, editData);

    if (resultado) {
      // Registrar no histórico detalhado
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: usuarioSistema } = await supabase
            .from("usuarios")
            .select("id, nome")
            .eq("auth_user_id", user.id)
            .single();

          if (usuarioSistema) {
            const alteracoes = [];
            if (card.titulo !== titulo) alteracoes.push(`Título: "${card.titulo}" → "${titulo}"`);
            if (card.protocolo !== protocolo) alteracoes.push(`Protocolo: "${card.protocolo}" → "${protocolo}"`);
            if (card.setor_id !== setor) {
              const setorVelho = tipoSetor.find(s => s.value === card.setor_id)?.label || "Desconhecido";
              const setorNovo = tipoSetor.find(s => s.value === setor)?.label || "Desconhecido";
              alteracoes.push(`Setor: ${setorVelho} → ${setorNovo}`);
            }
            if (card.clientes_afetados !== clientesAfetados) alteracoes.push(`Afetados: "${card.clientes_afetados}" → "${clientesAfetados}"`);
            if (card.tipo_ocorrencia !== tipoOcorrencia) alteracoes.push(`Tipo: "${card.tipo_ocorrencia}" → "${tipoOcorrencia}"`);

            const descAlteracoes = alteracoes.length > 0 ? alteracoes.join(" | ") : "Nenhuma alteração detectada nos campos principais.";

            await supabase.from("historico_escalonamento").insert([
              {
                chamado_id: card.id,
                nivel_origem: card.nivel_atual,
                nivel_destino: card.nivel_atual,
                escalonado_por: usuarioSistema.id,
                destinatario_id: card.responsavel_atual,
                data_escalonamento: new Date().toISOString(),
                observacao: `Chamado editado por ${usuarioSistema.nome}. Detalhes: ${descAlteracoes}`,
              },
            ]);
          }
        }
      } catch (error) {
        console.error("Erro ao registrar histórico de edição:", error);
      }

      toast.success("Chamado atualizado com sucesso!");
      setEditOpen(false);
      window.location.reload();
    }
  }

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] transition-all duration-300 ${
          editOpen
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      />

      <form
        onSubmit={handleSubmit}
        className={`
          fixed
          top-1/2
          left-1/2
          -translate-x-1/2
          -translate-y-1/2
          z-[70]
          flex
          flex-col
          gap-4
          w-full
          max-w-2xl
          bg-[#060708]
          rounded-xl
          p-6
          shadow-2xl
          border
          border-primary/30
          transition-all
          duration-300
          ${
            editOpen
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95 pointer-events-none"
          }
        `}
      >
        <button
          type="button"
          onClick={() => setEditOpen(false)}
          className="absolute right-4 top-4 w-8 h-8 bg-red-600/40 text-white p-1 rounded-full flex items-center justify-center hover:bg-red-700 transition-all cursor-pointer duration-300"
        >
          <X size={24} />
        </button>

        <h1 className="text-2xl font-bold text-center text-primary mb-2">
          Editar chamado
        </h1>

        <div>
          <label className="font-semibold text-primary">
            Título da ocorrência
          </label>

          <Input
            value={titulo}
            type="text"
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Digite aqui o título..."
          />
        </div>

        <div className="flex flex-row gap-4">
          <div className="w-full">
            <label className="font-semibold text-primary">
              Protocolo
            </label>

            <Input
              value={protocolo}
              onChange={(e) => setProtocolo(e.target.value)}
              placeholder="Digite aqui o protocolo..."
            />
          </div>

          <div className="w-full">
            <label className="font-semibold text-primary">
              Setor
            </label>

            <Select
              options={tipoSetor}
              value={setor}
              onChange={(e) => setSetor(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-row gap-4">
          <div className="w-full">
            <label className="font-semibold text-primary">
              Clientes Afetados
            </label>

            <Input
              value={clientesAfetados}
              onChange={(e) => setClientesAfetados(e.target.value)}
              placeholder="Ex: 50 ou Região X"
            />
          </div>

          <div className="w-full">
            <label className="font-semibold text-primary">
              Tipo de ocorrência
            </label>
            <Select
              value={tipoOcorrencia}
              onChange={(e) => setTipoOcorrencia(e.target.value)}
              options={tiposOcorrencia}
            />
          </div>
        </div>

        <div className="flex flex-row gap-4 mt-2">
          <ButtonPrimary
            type="submit"
            disabled={loading}
            label={loading ? "Salvando..." : "Salvar Alterações"}
          />
        </div>
      </form>
    </>
  );
};

export default FormEdit;