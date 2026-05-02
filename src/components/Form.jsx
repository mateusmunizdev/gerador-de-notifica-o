import { useState, useEffect } from "react";
import { Input, Select } from "./ui/Input.jsx";
import ButtonPrimary from "./ui/Button.jsx";
import dayjs from "dayjs";
import { X } from "lucide-react";
import { useSupabase } from "../hooks/useSupabase";
import { toast } from "react-toastify";
import { supabase } from "../utils/supabase";

const Form = ({ open, setOpen }) => {
  const [titulo, setTitulo] = useState("");
  const [protocolo, setProtocolo] = useState("");
  const [setor, setSetor] = useState("");
  const [prazoInicial, setPrazoInicial] = useState("");
  const [clientesAfetados, setClientesAfetados] = useState("");
  const[tipoOcorrencia, setTipoOcorrencia] = useState("");

  // input type="date" precisa obrigatoriamente de YYYY-MM-DD
  const [dataInicial, setDataInicial] = useState(
    dayjs().format("YYYY-MM-DD")
  );

  // input type="time" aceita HH:mm
  const [horaInicial, setHoraInicial] = useState(
    dayjs().format("HH:mm")
  );

  const { insertRecord, loading } = useSupabase("chamados");

  useEffect(() => {
    if (open) {
      setDataInicial(dayjs().format("YYYY-MM-DD"));
      setHoraInicial(dayjs().format("HH:mm"));
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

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

  const tiposOcorrencia = [
    {
      value: "Corretiva",
      label: "Corretiva",
    },
    {
      value: "Preventiva",
      label: "Preventiva",
    },
  ];

  async function handSubmit(e) {
    e.preventDefault();

    if (!titulo.trim()) {
      toast.error("Informe o título");
      return;
    }

    if (!tipoOcorrencia) {
      toast.error("Informe o tipo de ocorrência");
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

const {
  data: { user },
} = await supabase.auth.getUser();

const { data: usuarioSistema } = await supabase
  .from("usuarios")
  .select("id")
  .eq("auth_user_id", user.id)
  .single();

    
    const dataAbertura = dayjs(
      `${dataInicial} ${horaInicial}`,
      "YYYY-MM-DD HH:mm"
    ).toISOString();

    const novoChamado = {
      titulo,
      protocolo,
      setor_id: setor,
      aberto_por: usuarioSistema.id,
      data_abertura: dataAbertura,
      prazo_inicial: prazoInicial,
      clientes_afetados: clientesAfetados,
      tipo_ocorrencia: tipoOcorrencia,
    };

    const resultado = await insertRecord(novoChamado);

    if (resultado) {
      toast.success("Chamado criado com sucesso!");

      setTitulo("");
      setTipoOcorrencia("");
      setProtocolo("");
      setSetor("");
      setPrazoInicial("");
      setClientesAfetados("");
      setDataInicial(dayjs().format("YYYY-MM-DD"));
      setHoraInicial(dayjs().format("HH:mm"));

      setOpen(false);
      window.location.reload();
    }
  }

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-40 transition-all duration-300 ${
          open
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      />

      <form
        onSubmit={handSubmit}
        className={`
          fixed
          top-1/2
          left-1/2
          -translate-x-1/2
          -translate-y-1/2
          z-50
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
            open
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95 pointer-events-none"
          }
        `}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 w-8 h-8 bg-red-600/40 text-white p-1 rounded-full flex items-center justify-center hover:bg-red-700 transition-all cursor-pointer duration-300"
        >
          <X size={24} />
        </button>

        <h1 className="text-2xl font-bold text-center text-primary mb-2">
          Adicionar novo chamado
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

         <div>
          <label className="font-semibold text-primary">
            Tipo de ocorrência
          </label>

          <Select
            value={tipoOcorrencia}
            onChange={(e) => setTipoOcorrencia(e.target.value)}
            options={tiposOcorrencia}
            placeholder="Digite aqui o tipo de ocorrência..."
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
              Data de Abertura
            </label>
            <Input
              value={dataInicial}
              type="date"
              onChange={(e) => setDataInicial(e.target.value)}
            />
          </div>

          <div className="w-full">
            <label className="font-semibold text-primary">
              Hora de Abertura
            </label>
            <Input
              value={horaInicial}
              type="time"
              onChange={(e) => setHoraInicial(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-row gap-4">
          <div className="w-full">
            <label className="font-semibold text-primary">
              Prazo Inicial
            </label>

            <Input
              value={prazoInicial}
              type="datetime-local"
              onChange={(e) => setPrazoInicial(e.target.value)}
            />
          </div>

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
        </div>

        <div className="flex flex-row gap-4">
          <ButtonPrimary
            type="submit"
            disabled={loading}
            label={loading ? "Salvando..." : "Salvar Chamado"}
          />
        </div>
      </form>
    </>
  );
};

export default Form;