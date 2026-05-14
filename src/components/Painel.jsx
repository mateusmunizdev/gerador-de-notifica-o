import { Timer, Copy, Send, MessageSquare, X, Loader2, History, AlertCircle, Edit, Search } from "lucide-react";
import ButtonPrimary from "./ui/Button";
import ModalConfirm from "./ui/ModalConfirm";
import { useElapsedTime } from "../hooks/useElapsedTime";
import { useSupabase } from "../hooks/useSupabase";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { supabase } from "../utils/supabase";
import FormEdit from "./FormEdit";

/* ─────────────────────────────────────────────
   Utilitário de Cores
───────────────────────────────────────────── */
const getStatusColor = (startISO) => {
  if (!startISO) return { text: "text-emerald-500", border: "!border-t-emerald-500" };
  const diffMin = (Date.now() - new Date(startISO).getTime()) / 60000;

  if (diffMin > 720) return { text: "text-red-500", border: "!border-t-red-500" };      // > 12h (🔴 Nível 6)
  if (diffMin > 600) return { text: "text-orange-500", border: "!border-t-orange-400" }; // > 10h (🟠 Nível 5)
  if (diffMin > 480) return { text: "text-yellow-500", border: "!border-t-yellow-400" }; // > 8h  (🟡 Nível 4)
  if (diffMin > 360) return { text: "text-green-500", border: "!border-t-green-500" };   // > 6h  (🟢 Nível 3)
  if (diffMin > 240) return { text: "text-blue-500", border: "!border-t-blue-500" };     // > 4h  (🔵 Nível 2)
  
  return { text: "text-primary", border: "!border-t-primary" }; // Normal (< 4h)
};



async function handleEscalonar(chamado, destinatario, novoPrazo) {
  // A confirmação agora é feita via Modal no CardItem

  // usuário logado no auth
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    toast.error("Usuário não autenticado");
    return;
  }

  // buscar operador da tabela usuarios
  const { data: usuarioSistema, error: usuarioError } = await supabase
    .from("usuarios")
    .select("id, nome")
    .eq("auth_user_id", user.id)
    .single();

  if (usuarioError || !usuarioSistema) {
    console.error(usuarioError);
    toast.error("Usuário não encontrado no sistema");
    return;
  }

  /*
    IMPORTANTE:
    aqui estamos assumindo que:

    chamados.responsavel_atual
    → references destinatarios_escalonamento(id)

    (e não usuarios.id)
  */

  // 1 - atualizar chamado
  const updateData = {
    nivel_atual: destinatario.cargos?.nivel,
    responsavel_atual: destinatario.id,
    updated_at: new Date().toISOString(),
  };

  if (novoPrazo) {
    updateData.novo_prazo = novoPrazo;
  }

  const { error: updateError } = await supabase
    .from("chamados")
    .update(updateData)
    .eq("id", chamado.id);

  if (updateError) {
    console.error(updateError);
    toast.error("Erro ao atualizar chamado");
    return;
  }

  // 2 - salvar histórico
  const { error: historicoError } = await supabase
    .from("historico_escalonamento")
    .insert([
      {
        chamado_id: chamado.id,
        nivel_origem: chamado.nivel_atual,
        nivel_destino: destinatario.cargos?.nivel,
        escalonado_por: usuarioSistema.id,
        destinatario_id: destinatario.id,
        data_escalonamento: new Date().toISOString(),
        observacao: `Escalonamento manual realizado por ${usuarioSistema.nome}`,
      },
    ]);

  if (historicoError) {
    console.error(historicoError);
    toast.error("Erro ao salvar histórico");
    return;
  }

  toast.success("Chamado escalonado com sucesso");

  // atualizar tela - removido reload para usar refresh suave
  // window.location.reload();
}

/* ─────────────────────────────────────────────
   Subcomponente: Card Individual
 ───────────────────────────────────────────── */
const CardItem = ({ card, dadosEscalonamento, setEditOpen, setSelectedCard, onRefresh, refreshTrigger }) => {

  console.log(card);
  const startISO = card.data_abertura;
  const endISO = card.status === "encerrado" ? card.data_encerramento : null;
  const elapsed = useElapsedTime(startISO, endISO);
  const colorClasses = getStatusColor(startISO);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [novaNota, setNovaNota] = useState("");
  const [isLoadingNota, setIsLoadingNota] = useState(false);
  const [notas, setNotas] = useState([]);
  const [isLoadingNotasList, setIsLoadingNotasList] = useState(false);
  const [isHistoricoModalOpen, setIsHistoricoModalOpen] = useState(false);
  const [historico, setHistorico] = useState([]);
  const [isLoadingHistorico, setIsLoadingHistorico] = useState(false);
  
  const [escalonarTarget, setEscalonarTarget] = useState(null);
  const [novoPrazoInput, setNovoPrazoInput] = useState("");
  const [isEscalonando, setIsEscalonando] = useState(false);
  

  // Modal de Confirmação para Finalizar
  const [isFinalizarConfirmOpen, setIsFinalizarConfirmOpen] = useState(false);
  const [isFinalizando, setIsFinalizando] = useState(false);
  const [historicoIds, setHistoricoIds] = useState([]);
  const [isLoadingHistoricoIds, setIsLoadingHistoricoIds] = useState(true);
  const [observacaoEncerramento, setObservacaoEncerramento] = useState("");

  // Bloquear scroll do body quando qualquer modal estiver aberto
  useEffect(() => {
    const anyModalOpen = isModalOpen || isHistoricoModalOpen || !!escalonarTarget || isFinalizarConfirmOpen;
    if (anyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen, isHistoricoModalOpen, escalonarTarget, isFinalizarConfirmOpen]);



async function fetchHistoricoIds() {
  setIsLoadingHistoricoIds(true);
  const { data } = await supabase
    .from("historico_escalonamento")
    .select("destinatario_id")
    .eq("chamado_id", card.id);

  if (data) {
    setHistoricoIds(data.map(item => item.destinatario_id));
  }
  setIsLoadingHistoricoIds(false);
}


useEffect(() => {
  fetchHistoricoIds();
}, [refreshTrigger, card.id]);










  async function handleFinalizar() {
    if (!observacaoEncerramento.trim()) {
      toast.error("A observação de encerramento é obrigatória");
      return;
    }

    setIsFinalizando(true);
    // usuário autenticado
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Usuário não autenticado");
      setIsFinalizando(false);
      return;
    }

    // buscar usuário interno
    const { data: usuarioSistema, error: usuarioError } = await supabase
      .from("usuarios")
      .select("id, nome")
      .eq("auth_user_id", user.id)
      .single();

    if (usuarioError || !usuarioSistema) {
      toast.error("Usuário não encontrado");
      setIsFinalizando(false);
      return;
    }

    // calcular duração
    const abertura = new Date(card.data_abertura);
    const encerramento = new Date();

    const diffMs = encerramento - abertura;
    const diffHoras = Math.floor(diffMs / 1000 / 60 / 60);
    const diffMinutos = Math.floor((diffMs / 1000 / 60) % 60);

    const tempoTotal = `${diffHoras}h ${diffMinutos}min`;

    // atualizar chamado
    const { error: updateError } = await supabase
      .from("chamados")
      .update({
        status: "encerrado",
        data_encerramento: encerramento.toISOString(),
        encerrado_por: usuarioSistema.id,
        tempo_total: tempoTotal,
        observacao_encerramento: observacaoEncerramento,
        updated_at: encerramento.toISOString(),
      })
      .eq("id", card.id);

    if (updateError) {
      console.error(updateError);
      toast.error("Erro ao finalizar chamado");
      setIsFinalizando(false);
      return;
    }

    // Registrar no histórico
    const destId = card.responsavel_atual;

    const { error: histError } = await supabase
      .from("historico_escalonamento")
      .insert([
        {
          chamado_id: card.id,
          nivel_origem: card.nivel_atual,
          nivel_destino: card.nivel_atual,
          escalonado_por: usuarioSistema.id,
          destinatario_id: destId,
          data_escalonamento: encerramento.toISOString(),
          observacao: `Chamado encerrado por ${usuarioSistema.nome}. Observação: ${observacaoEncerramento}`,
        },
      ]);

    if (histError) {
      console.error("Erro ao registrar no histórico:", histError);
    }

    toast.success("Chamado finalizado com sucesso");
    if (onRefresh) onRefresh();
  }

  // Função para formatar o prazo caso ele venha do datetime-local (YYYY-MM-DDTHH:mm)
  const formatPrazo = (valor) => {
    if (!valor || valor === "Não informado") return "Não informado";
    if (typeof valor === "string" && valor.includes("T")) {
      const [data, hora] = valor.split("T");
      const [ano, mes, dia] = data.split("-");
      // se tiver segundos no hora, tira
      const horaCurta = hora.substring(0, 5);
      return `${dia}/${mes}/${ano} às ${horaCurta}`;
    }
    return valor;
  };

  async function fetchHistorico() {
    setIsLoadingHistorico(true);
    const { data, error } = await supabase
      .from('historico_escalonamento')
      .select(`
        id,
        nivel_origem,
        nivel_destino,
        observacao,
        data_escalonamento,
        usuarios ( nome ),
        destinatarios_escalonamento ( nome )
      `)
      .eq('chamado_id', card.id)
      .order('data_escalonamento', { ascending: false });

    if (error) {
      console.error("Erro ao buscar histórico:", error);
      // Tentativa de fallback sem join caso a foreign key dê erro de ambiguidade
      const { data: fallbackData } = await supabase
        .from('historico_escalonamento')
        .select('*')
        .eq('chamado_id', card.id)
        .order('data_escalonamento', { ascending: false });
      setHistorico(fallbackData || []);
    } else {
      setHistorico(data || []);
    }
    setIsLoadingHistorico(false);
  }

  useEffect(() => {
    if (isHistoricoModalOpen) {
      fetchHistorico();
    }
  }, [isHistoricoModalOpen]);

  const getMensagemEscalonamento = (escalonamento) => {
    const titulo = card.titulo || "Sem título";
    const protocolo = card.protocolo || "";
    const aberturaData = new Date(card.data_abertura).toLocaleDateString();
    const aberturaHora = new Date(card.data_abertura).toLocaleTimeString();
    const abertura = `${aberturaData} às ${aberturaHora}`;
    // Pegando clientes afetados e priorizando novo_prazo > prazo_inicial > prazo
    const afetados = card.clientes_afetados || card.afetados || "Não informado";

    const prazoRaw = card.novo_prazo || card.prazo_inicial || card.prazo || "Não informado";
    const prazo = formatPrazo(prazoRaw);
    const prazoInicial = formatPrazo(card.prazo_inicial || "Não informado");
    const notaCard = notas.length > 0 ? notas[notas.length - 1].nota : "";
    console.log(notaCard);
    let cabecalho = "";
    let linhaPrazo = `Prazo: ${prazo}`;
    const nivel = escalonamento.cargos?.nivel;

    if (nivel === 2) {
      cabecalho = "🔵 +4 horas de abertura de chamado 🔵";
      linhaPrazo = `Novo prazo: ${prazo}`;
    } else if (nivel === 3) {
      cabecalho = "🟢 +6 horas de abertura de chamado 🟢";
      linhaPrazo = `Novo prazo: ${prazo}`;
    } else if (nivel === 4) {
      cabecalho = "🟡 +8 horas de abertura do chamado 🟡";
      linhaPrazo = `Novo prazo: ${prazo}`;
    } else if (nivel === 5) {
      cabecalho = "🟠 +10 horas de abertura do chamado 🟠";
      linhaPrazo = `Novo prazo: ${prazo}`;
    } 
     else if (nivel === 6) {
      cabecalho = "🔴 +12 horas de abertura do chamado 🔴";
      linhaPrazo = `Novo prazo: ${prazo}`;
    }
     else if (nivel === 7) {
      cabecalho = "🟣 +24 horas de abertura do chamado 🟣";
      linhaPrazo = `Novo prazo: ${prazo}`;
    } 
    else {
      cabecalho = `⚪ Escalonamento imediato ⚪`;
      linhaPrazo = ``;
    }

    return `Segue chamado escalonado para acompanhamento

${cabecalho}

${titulo} (Protocolo: ${protocolo})
Abertura do chamado: ${abertura}
Prazo inicial: ${prazoInicial}
Clientes afetados: ${afetados}
${linhaPrazo}
${notaCard ? `Observação: ${notaCard}` : ""}

`;
  };

  const handleCopy = (escalonamento) => {
    const texto = escalonamento.telefone || escalonamento.celular || escalonamento.contato || "";
    if (!texto) {
      toast.error("Telefone não encontrado para este contato.");
      return;
    }
    navigator.clipboard.writeText(texto);
    toast.success("Telefone copiado para a área de transferência!");
  };

  const handleWhatsApp = (escalonamento) => {
    const msg = getMensagemEscalonamento(escalonamento);
    const tel = (escalonamento.telefone || escalonamento.celular || escalonamento.contato || "").replace(/\D/g, '');
    if (!tel) {
       toast.error("Telefone não encontrado para abrir o WhatsApp.");
       return;
    }
    const url = `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  const handleTelegram = (escalonamento) => {
    const msg = getMensagemEscalonamento(escalonamento);
    const url = `https://t.me/share/url?url=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  async function fetchNotas() {
    setIsLoadingNotasList(true);
    const { data, error } = await supabase
      .from('notas_chamado')
      .select(`
        id,
        nota,
        created_at,
        usuarios ( nome )
      `)
      .eq('chamado_id', card.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Erro ao buscar notas:", error);
      toast.error("Erro ao carregar as notas do chamado.");
    } else {
      setNotas(data || []);
    }
    setIsLoadingNotasList(false);
  }

  const onClickEscalonar = (escalonamento) => {
    if(card.responsavel_atual === escalonamento.id){
      toast.warning(`O chamado já foi escalado para ${escalonamento.nome}`);
      return;
    }
    if(historicoIds.includes(escalonamento.id)){
      toast.warning(`O chamado já foi escalado para ${escalonamento.nome}`);
      return;
    }
    
    setEscalonarTarget(escalonamento);
    setNovoPrazoInput(card.novo_prazo || "");
  };

  const confirmarEscalonamento = async () => {
    if (!escalonarTarget) return;
    setIsEscalonando(true);
    await handleEscalonar(card, escalonarTarget, novoPrazoInput);
    setIsEscalonando(false);
    setEscalonarTarget(null);
    if (onRefresh) onRefresh();
  };

  useEffect(() => {
    // Busca as notas logo de início para poder mostrar a contagem no botão
    fetchNotas();
  }, [refreshTrigger, card.id]);


  async function handleSalvarNota(id, textoNota) {
    if(!textoNota) {
      toast.error("Digite uma nota");
      return;
    }
    
    setIsLoadingNota(true);
    
    // 1 - Buscar usuário autenticado atual
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Usuário não autenticado");
      setIsLoadingNota(false);
      return;
    }

    // 2 - Buscar usuário no nosso sistema
    const { data: usuarioSistema, error: usuarioError } = await supabase
      .from("usuarios")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (usuarioError || !usuarioSistema) {
      toast.error("Usuário não encontrado no sistema");
      setIsLoadingNota(false);
      return;
    }
    
    // 3 - Inserir a nota com o id correto do usuarioSistema
    const { error: updateError } = await supabase
      .from("notas_chamado")
      .insert([
        {
          chamado_id: id,
          usuario_id: usuarioSistema.id,
          nota: textoNota
        }
      ]);

    setIsLoadingNota(false);

    if(updateError) {
      console.error(updateError);
      toast.error("Erro ao adicionar nota");
      return;
    }
    
    toast.success("Nota adicionada com sucesso");
    setNovaNota(""); // limpar input
    fetchNotas(); // Atualiza as notas imediatamente
  }

  return (
    <div
      className={`relative w-full flex flex-col gap-2 items-center p-3 border border-primary border-t-[6px] ${colorClasses.border} rounded-xl bg-black/60 transition-colors duration-500`}
    >
      {!isLoadingHistoricoIds && historicoIds?.length < 1 && (
        <span className="w-4 h-4 bg-red-500 rounded-full absolute top-2 right-2 shadow-lg animate-pulse">
         
        </span>
      )}
      
      <div className="w-full flex flex-col gap-1 justify-center items-start">
        {/* Data de abertura */}
        <div className="text-xs text-white/60 border-b border-white/10 w-full py-1 flex flex-col gap-1">
         <div className="flex items-center gap-4">
           <p>
            Operador:{" "}
            <span className=" text-primary">
              {card.usuarios?.nome || "Usuario não encontrado"}
            </span>
          </p>
          <p>
            Data de abertura: {new Date(card.data_abertura).toLocaleDateString()} às{" "}
            {new Date(card.data_abertura).toLocaleTimeString()}
          </p>
         </div>
          <div className="flex items-center gap-4">
            <p>
            Prazo inicial: {card.prazo_inicial ? new Date(card.prazo_inicial).toLocaleDateString() : "Não definido"} {" "}
            {card.prazo_inicial ? new Date(card.prazo_inicial).toLocaleTimeString() : ""}
          </p>
          <div className="flex items-center gap-1">
           <p className="flex items-center gap-1">
             Prazo Atual: {card.novo_prazo ? new Date(card.novo_prazo).toLocaleDateString() : "Não definido"}  {" "}
             {card.novo_prazo ? new Date(card.novo_prazo).toLocaleTimeString() : ""}
            </p>
          </div>
          </div>
        </div>

        {/* Título */}
        <div className="flex flex-row justify-between items-center gap-4">
          <div className="text-primary font-semibold text-lg text-left w-full  text-wrap">
          {card.titulo}
          
        </div>
        <Edit 
  onClick={() => {
    setSelectedCard(card);
    setEditOpen(true);
  }} 
  className="cursor-pointer text-white/50 hover:text-primary transition-colors" 
  size={20}
/>
        </div>
        

        {/* Detalhes */}
        <div className="w-full flex flex-row items-center gap-4">
          <div className="text-xs text-white/60">
            Protocolo:{" "}
            <span 
              onClick={() => {
                navigator.clipboard.writeText(card.protocolo);
                toast.info("Protocolo copiado!");
              }}
              className="font-semibold text-white/60 hover:text-primary transition-colors cursor-pointer"
              title="Clique para copiar o protocolo"
            >
              {card.protocolo}
            </span>
          </div>
          <span className="text-xs text-white/60">|</span>
          <div className="text-xs text-white/60">
            Setor:{" "}
            <span className="font-semibold text-primary">
              {card.setores?.sigla || "Setor não encontrado"}
            </span>
          </div>
           <span className="text-xs text-white/60">|</span>
          <div className="flex items-center gap-1">
            <span className="text-xs text-white/60">Clientes Afetados: </span>
            <span className={`font-semibold ${card.clientes_afetados <= 10 ? "text-emerald-500" : card.clientes_afetados <= 100 ? "text-yellow-500" : "text-red-500"}`}>
              {card.clientes_afetados === 0 ? "Sem Impacto" : card.clientes_afetados === null ? "N/D" : card.clientes_afetados}
            </span>
          </div>
        </div>
        
      </div>
      

      {/* ⏱ Temporizador ao vivo */}
      <div className="w-full flex items-center justify-center bg-white/5 border border-primary/10 p-2 rounded-full my-2">
        <div
          className={`flex items-center justify-center text-2xl font-bold ${colorClasses.text}`}
          style={{ fontFamily: 'monospace' }}
        >
          <Timer size={24} className="shrink-0 mr-2" />
          {elapsed ? elapsed.split("").map((char, idx) => (
            <span key={idx} className="inline-block w-[16px] text-center">
              {char}
            </span>
          )) : "Carregando..."}
        </div>
      </div>
      <div className="w-full flex justify-center items-center my-2">
         <button 
           onClick={() => setIsModalOpen(true)}
           className="relative h-10 px-3 border border-gray-600/20 border-r-0 rounded-l-md bg-gray-800/60 hover:bg-gray-700/60 text-primary hover:text-primary/80 transition-colors flex items-center justify-center cursor-pointer"
           title="Ver todas as notas"
         >
           <MessageSquare size={16} />
           {notas.length > 0 && (
             <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-bold min-w-[14px] h-[14px] px-1 flex items-center justify-center rounded-full">
               {notas.length}
             </span>
           )}
         </button>
         <textarea
           value={novaNota}
           onChange={(e) => setNovaNota(e.target.value)}
           className="w-full bg-gray-900/40 border h-10 border-gray-600/20 p-2 text-white text-sm resize-none focus:outline-none"
           placeholder="Adicione uma nota"
         />
         <button
           onClick={() => handleSalvarNota(card.id, novaNota)}
           disabled={isLoadingNota}
           className="p-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 bg-primary/80 text-white hover:text-white rounded-r-md h-10 transition-all flex items-center justify-center w-10" title="Salvar nota">
           {isLoadingNota ? <Loader2 size={16} className="animate-spin" /> : <Send size={16}/>}
         </button>
      </div>

      {/* Modal de Histórico */}
      {isHistoricoModalOpen && createPortal(
        <div className="fixed inset-0 z-[150] flex items-start justify-center p-2 md:p-6 bg-black/80 backdrop-blur-sm transition-all duration-300 overflow-y-auto">
          <div className="absolute inset-0" onClick={() => setIsHistoricoModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#11141d] border border-white/10 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300 flex flex-col mt-10 mb-10 max-h-[85vh]">
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#11141d] rounded-t-2xl z-10">
              <h3 className="text-white font-bold flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <History size={18} className="text-primary" />
                </div>
                Histórico do Chamado
              </h3>
              <button 
                onClick={() => setIsHistoricoModalOpen(false)}
                className="text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all p-2"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 pt-16 flex flex-col gap-3 overflow-y-auto custom-scrollbar flex-1 rounded-b-2xl">
              {isLoadingHistorico ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="animate-spin text-primary" size={24} />
                </div>
              ) : historico.length > 0 ? (
                historico.map(hist => (
                  <div key={hist.id} className="bg-white/5 border border-white/10 rounded-lg p-3 flex flex-col gap-1 relative ">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/50"></div>
                    <div className="flex justify-between items-center text-xs text-white/50 pl-2">
                      <span className="font-semibold text-primary/80">
                        {hist.usuarios?.nome || "Usuário não identificado"}
                      </span>
                      <span>{new Date(hist.data_escalonamento).toLocaleString()}</span>
                    </div>
                    <div className="text-sm text-white/80 pl-2 mt-1">
                      {hist.observacao?.includes("Chamado encerrado") ? (
                         <span className="font-semibold text-red-400">
                           Ação: Encerramento do Chamado
                         </span>
                      ) : hist.observacao?.includes("Chamado editado") ? (
                         <span className="font-semibold text-blue-400">
                           Ação: Edição de Chamado
                         </span>
                      ) : (
                         <>
                           Escalonado para <span className="font-semibold text-white">{hist.destinatarios_escalonamento?.nome || "Desconhecido"}</span>
                         </>
                      )}
                    </div>
                    {hist.observacao && (
                      <div className="text-xs text-white/60 pl-2 mt-2 italic bg-black/20 p-2 rounded">
                        "{hist.observacao}"
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center text-white/50 py-4">Nenhum histórico encontrado para este chamado.</div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal de Escalonamento */}
      {escalonarTarget && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 transition-opacity">
          <div className="bg-[#11141d] border border-primary/20 w-full max-w-sm rounded-xl flex flex-col shadow-2xl p-6 gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-white font-semibold text-lg">
                Confirmar Escalonamento
              </h3>
              <button 
                onClick={() => setEscalonarTarget(null)}
                className="text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <p className="text-white/80 text-sm">
              Você está escalonando este chamado para <strong className="text-primary">{escalonarTarget.nome}</strong>.
            </p>
            
            <p className="text-white/60 text-sm mt-2 mb-2 bg-black/20 p-2 rounded border border-white/5">
              Prazo atual: <span className="text-white/90 font-semibold">{formatPrazo(card.novo_prazo || card.prazo_inicial || "Não informado")}</span>
            </p>

            <div className="flex flex-col gap-1">
              <label className="text-white/60 text-sm font-semibold">Qual o novo prazo?</label>
              <input
                type="datetime-local"
                value={novoPrazoInput}
                onChange={(e) => setNovoPrazoInput(e.target.value)}
                className="w-full bg-black/40 border border-gray-600/40 rounded-md p-2 text-white text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setEscalonarTarget(null)}
                className="flex-1 py-2 rounded-md bg-gray-800 text-white/70 hover:bg-gray-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEscalonamento}
                disabled={isEscalonando}
                className="flex-1 py-2 rounded-md bg-primary text-white hover:bg-primary/80 transition-colors flex justify-center items-center gap-2"
              >
                {isEscalonando ? <Loader2 size={16} className="animate-spin" /> : "Escalonar"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal de Notas */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[200] flex items-start justify-center p-2 md:p-6 bg-black/85 backdrop-blur-md transition-all duration-300 overflow-y-auto">
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-2xl bg-[#11141d] border border-primary/30 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300 flex flex-col mt-12 mb-12 max-h-[85vh]">
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#11141d] rounded-t-2xl z-20">
              <h3 className="text-white font-bold flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <MessageSquare size={20} className="text-primary" />
                </div>
                NOTAS E OBSERVAÇÕES
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all p-2"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 pt-16 flex flex-col gap-4 overflow-y-auto custom-scrollbar flex-1">
              {isLoadingNotasList ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="animate-spin text-primary" size={24} />
                </div>
              ) : notas.length > 0 ? (
                notas.map(note => (
                  <div key={note.id} className="bg-white/5 border border-white/10 rounded-lg p-3 flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs text-white/50">
                      <span className="font-semibold text-primary/80">
                        {note.usuarios?.nome || "Sistema"}
                      </span>
                      <span>{new Date(note.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-white/90 mt-1 whitespace-pre-wrap">{note.nota}</p>
                  </div>
                ))
              ) : (
                <div className="text-center text-white/50 py-4">Nenhuma nota encontrada para este chamado.</div>
              )}
            </div>

            <div className="p-6 border-t border-white/5 bg-black/40 rounded-b-2xl">
              <div className="w-full flex justify-center items-center">
                 <textarea
                   value={novaNota}
                   onChange={(e) => setNovaNota(e.target.value)}
                   className="w-full bg-gray-900/80 border min-h-[40px] border-gray-600/40 rounded-l-md p-2 text-white text-sm focus:outline-none focus:border-primary/50 resize-y"
                   placeholder="Adicione uma nova nota..."
                   rows={2}
                  />
                  <button 
                    onClick={() => handleSalvarNota(card.id, novaNota)}
                    disabled={isLoadingNota}
                    className="px-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 bg-primary/80 text-white hover:text-white rounded-r-md transition-all flex items-center justify-center self-stretch" title="Salvar nota">
                    {isLoadingNota ? <Loader2 size={16} className="animate-spin" /> : <Send size={16}/>}
                  </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
     
      <div className="w-full flex flex-col gap-2 text-white">
        {dadosEscalonamento
          ?.filter((esc) => esc.setor_id === card.setor_id)
          .map((escalonamento) => (
            <div
              key={escalonamento.id}
              className={`flex flex-row items-center gap-2 border ${
                card.responsavel_atual === escalonamento.id ? "card " : ""
              } border-gray-600/20 rounded-lg p-2 w-full ${
                historicoIds.includes(escalonamento.id)
                  ? "bg-emerald-900 border-none opacity-30"
                  : ""
              } `}
            >
              <div className="w-full flex flex-row">
                <div 
                 onClick={() => onClickEscalonar(escalonamento)}
                className="w-full flex justify-start items-center gap-2 cursor-pointer hover:bg-white/5 rounded p-1 transition-colors" title="Escalonar ocorrência">
                  <p className="text-sm font-semibold">{escalonamento.cargos?.hora_limite}</p>
                  <span className="text-xs text-white/40">-</span>
                  <p className="text-sm">{escalonamento.nome}</p>
                </div>
                <div className="flex justify-end items-center gap-2">
                  {/* Botão Copiar */}
                  <button 
                    onClick={() => handleCopy(escalonamento)}
                    className="p-2 cursor-pointer hover:bg-white/10 text-white/70 hover:text-white rounded-full transition-all" title="Copiar Telefone">
                    <Copy size={16} />
                  </button>
                  
                  {/* Botão Telegram */}
                  <button 
                    onClick={() => handleTelegram(escalonamento)}
                    className="p-2 cursor-pointer hover:bg-[#0088cc]/20 text-[#0088cc] rounded-full transition-all" title="Enviar Telegram">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.329-.912.489-1.3.478-.426-.011-1.245-.242-1.853-.441-.747-.245-1.341-.374-1.289-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635.099-.002.321.023.465.14.121.098.154.23.167.33.012.109.016.219.011.329z"/>
</svg>
                  </button>

                  {/* Botão WhatsApp */}
                  <button 
                    onClick={() => handleWhatsApp(escalonamento)}
                    className="p-2 cursor-pointer hover:bg-[#25D366]/20 text-[#25D366] rounded-full transition-all" title="Enviar WhatsApp">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </button>
                </div>
              </div>
             
              
            </div>
          ))}
      </div>

      <div className="w-full flex gap-2">
        <button 
           onClick={() => setIsHistoricoModalOpen(true)}
           className={`h-auto px-4 py-2 border border-gray-600/20 rounded-md bg-[#11141d]/80 hover:bg-primary/20 text-white/50 hover:text-primary transition-colors flex items-center justify-center cursor-pointer ${card.status === "encerrado" ? "flex-1 gap-2" : ""}`}
           title="Ver Histórico de Escalonamento"
         >
           <History size={20} />
           {card.status === "encerrado" && <span className="font-semibold text-sm">Ver Histórico</span>}
         </button>
        {card.status !== "encerrado" && (
          <div className="flex-1">
            <ButtonPrimary
              onClick={() => setIsFinalizarConfirmOpen(true)}
              label="Finalizar Chamado" 
            />
          </div>
        )}
      </div>

      {/* Modal de Confirmação de Finalização com Observação */}
      {isFinalizarConfirmOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsFinalizarConfirmOpen(false)} />
          <div className="relative bg-[#11141d] border border-white/10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                  <AlertCircle size={24} />
                </div>
                <button onClick={() => setIsFinalizarConfirmOpen(false)} className="text-white/40 hover:text-white transition-colors p-1">
                  <X size={20} />
                </button>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Finalizar Chamado</h3>
              <p className="text-white/60 text-sm mb-4">
                Deseja realmente encerrar este chamado? Esta ação registrará o tempo total de atendimento.
              </p>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-primary">Observação de Encerramento (Obrigatório)</label>
                <textarea
                  value={observacaoEncerramento}
                  onChange={(e) => setObservacaoEncerramento(e.target.value)}
                  className="w-full bg-black/40 border border-gray-600/40 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-primary min-h-[100px] resize-none"
                  placeholder="Descreva o que foi feito para solucionar o chamado..."
                  required
                />
              </div>
            </div>
            
            <div className="flex gap-3 p-6 pt-0">
              <button
                onClick={() => setIsFinalizarConfirmOpen(false)}
                className="flex-1 py-3 rounded-xl bg-white/5 text-white/70 font-semibold hover:bg-white/10 transition-all border border-white/5"
              >
                Cancelar
              </button>
              <button
                onClick={handleFinalizar}
                disabled={isFinalizando || !observacaoEncerramento.trim()}
                className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isFinalizando ? <Loader2 size={18} className="animate-spin" /> : "Finalizar Chamado"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Painel principal
───────────────────────────────────────────── */
const Painel = ({ refreshTrigger, onLoadingChange, onRefresh }) => {
  const [dados, setDados] = useState([]);
  const [dadosEscalonamento, setDadosEscalonamento] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState("ativo");
    const [filtroSetor, setFiltroSetor] = useState("Todos");
    const [busca, setBusca] = useState("");

   const [editOpen, setEditOpen] = useState(false);
   const [selectedCard, setSelectedCard] = useState(null);
   const [viewingCard, setViewingCard] = useState(null);

  const { fetchRecords, loading: loadingRecords } = useSupabase("chamados");
  const { fetchEscalonamento, loading: loadingEscalonamento } = useSupabase("destinatarios_escalonamento");

  // Report loading state to parent
  useEffect(() => {
    if (onLoadingChange) {
      onLoadingChange(loadingRecords || loadingEscalonamento);
    }
  }, [loadingRecords, loadingEscalonamento, onLoadingChange]);

  useEffect(() => {
    async function fetchBase() {
      const dadosBase = await fetchRecords();
      setDados(dadosBase || []);
    }
    fetchBase();
  }, [refreshTrigger, fetchRecords]);

  useEffect(() => {
    async function fetchBaseEscalonamento() {
      const dadosBaseEscalonamento = await fetchEscalonamento();
      const ordenado = (dadosBaseEscalonamento || []).sort((a, b) => {
        const nivelA = a.cargos?.nivel || 0;
        const nivelB = b.cargos?.nivel || 0;
        if (nivelA !== nivelB) return nivelA - nivelB;
        return (a.nome || "").localeCompare(b.nome || "");
      });
      setDadosEscalonamento(ordenado);
    }
    fetchBaseEscalonamento();
  }, [refreshTrigger, fetchEscalonamento]);

  return (
    <div className="fade-in w-full">
      <FormEdit editOpen={editOpen} setEditOpen={setEditOpen} card={selectedCard} />
      {/* Resumo por setor */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-white p-4 bg-[#11141d] rounded-md mb-4">
        {["Externa(NE)", "Externa(NO)", "Interna(NE)", "Interna(NO)", "NOC"].map(
          (setor) => (
            <div
              key={setor}
              className="w-full h-full flex flex-col items-center justify-between p-1 border border-primary rounded-md bg-black/60"
            >
              <div className="text-xs">{setor}</div>
              <div className="text-primary font-semibold text-2xl">
                {dados.filter((card) => card.setores?.sigla === setor && card.status === "ativo").length}
              </div>
            </div>
          )
        )}
      </div>

      {/* Abas de Filtro */}
      <div className="w-full border-t-2 border-primary flex flex-row gap-2  p-4 rounded-md">
        <button
          onClick={() => setFiltroStatus("ativo")}
          className={`flex-1 py-3 border border-primary/20 text-center font-semibold rounded-md transition-all cursor-pointer ${
            filtroStatus === "ativo" 
              ? "bg-primary text-white shadow-md shadow-primary/20" 
              : "bg-black/40 text-white/50 hover:bg-primary/20 hover:text-white"
          }`}
        >
          Chamados Abertos {dados.filter((c)=> c.status === "ativo").length > 0 && "("+dados.filter((c)=> c.status === "ativo").length +")"}  
        </button>
        <button
          onClick={() => setFiltroStatus("encerrado")}
          className={`flex-1 py-3 text-center font-semibold border border-primary/20 rounded-md transition-all cursor-pointer ${
            filtroStatus === "encerrado" 
              ? "bg-primary text-white shadow-md shadow-primary/20" 
              : "bg-black/40 text-white/50 hover:bg-primary/20 hover:text-white"
          }`}
        >
          Chamados Encerrados {dados.filter((c)=> c.status === "encerrado").length > 0 && "("+dados.filter((c)=> c.status === "encerrado").length +")"}  
        </button>
      </div>
      
    <div className="w-full flex flex-row gap-2 px-4 mb-2">
      <button
        onClick={() => setFiltroSetor("Todos")}
        className={`flex-1 py-1 border border-primary/20 text-center font-semibold rounded-md transition-all cursor-pointer bg-black/40 text-white/50 hover:bg-primary/30 hover:text-white ${filtroSetor === "Todos" ? "bg-primary/20 text-white" : ""}`}>Todos ({dados.filter((c)=> c.status === filtroStatus).length})</button>
      <button 
        onClick={() => setFiltroSetor("NO")}
        className={`flex-1 py-1 border border-primary/20 text-center font-semibold rounded-md transition-all cursor-pointer bg-black/40 text-white/50 hover:bg-primary/30 hover:text-white ${filtroSetor === "NO" ? "bg-primary/20 text-white" : ""}`}>NO ({dados.filter((c)=> c.setores?.sigla.includes("NO") && c.status === filtroStatus).length})</button>
      <button 
        onClick={() => setFiltroSetor("NE")}
        className={`flex-1 py-1 border border-primary/20 text-center font-semibold rounded-md transition-all cursor-pointer bg-black/40 text-white/50 hover:bg-primary/30 hover:text-white ${filtroSetor === "NE" ? "bg-primary/20 text-white" : ""}`}>NE ({dados.filter((c)=> c.setores?.sigla.includes("NE") && c.status === filtroStatus).length})</button>
      <button 
        onClick={() => setFiltroSetor("NOC")}
        className={`flex-1 py-1 border border-primary/20 text-center font-semibold rounded-md transition-all cursor-pointer bg-black/40 text-white/50 hover:bg-primary/30 hover:text-white ${filtroSetor === "NOC" ? "bg-primary/20 text-white" : ""}`}>NOC ({dados.filter((c)=> c.setores?.sigla.includes("NOC") && c.status === filtroStatus).length})</button>
    </div>

    {/* Barra de Pesquisa */}
    <div className="w-full px-4 mb-4">
      <div className="relative group">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-primary transition-colors">
          <Search size={18} />
        </div>
        <input
          type="text"
          placeholder="Pesquisar por título ou protocolo..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full bg-black/40 border border-primary/20 rounded-md py-2 pl-10 pr-12 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 transition-all"
        />
        {busca && (
          <button 
            onClick={() => setBusca("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-red-500 transition-colors cursor-pointer text-xs font-semibold"
          >
            LIMPAR
          </button>
        )}
      </div>
    </div>

      {/* Cards de escalação ou Lista de Encerrados */}
      <div className="w-full rounded-md p-4">
        {dados.filter((card) => card.status === filtroStatus).length === 0 ? (
          <div className="w-full flex flex-col items-center justify-center p-12 border border-dashed border-gray-600/30 rounded-xl bg-black/20 text-white/50">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="9" x2="15" y2="15"></line>
              <line x1="15" y1="9" x2="9" y2="15"></line>
            </svg>
            <p className="text-lg font-semibold">Nenhum chamado encontrado</p>
            <p className="text-sm opacity-70">
              {filtroStatus === "ativo" ? "Não há chamados abertos no momento." : "Você ainda não tem chamados encerrados."}
            </p>
          </div>
        ) : filtroStatus === "ativo" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dados.filter((card) => 
              card.status === "ativo" && 
              (filtroSetor === "Todos" || card.setores?.sigla.includes(filtroSetor)) &&
              (card.titulo?.toLowerCase().includes(busca.toLowerCase()) || card.protocolo?.toLowerCase().includes(busca.toLowerCase()))
            ).map((card) => (
              <CardItem
                key={card.id}
                card={card}
                dadosEscalonamento={dadosEscalonamento}
                setEditOpen={setEditOpen}
                setSelectedCard={setSelectedCard}
                onRefresh={onRefresh}
                refreshTrigger={refreshTrigger}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="w-full bg-black/40 border border-primary/20 rounded-t-lg p-3 grid grid-cols-12 text-xs font-bold text-primary uppercase tracking-wider">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-7">Descrição</div>
              <div className="col-span-4 text-right">Protocolo</div>
            </div>
            <div className="flex flex-col gap-1">
              {dados
                .filter((card) => 
                  card.status === "encerrado" && 
                  (filtroSetor === "Todos" || card.setores?.sigla.includes(filtroSetor)) &&
                  (card.titulo?.toLowerCase().includes(busca.toLowerCase()) || card.protocolo?.toLowerCase().includes(busca.toLowerCase()))
                )
                .sort((a, b) => new Date(b.data_encerramento) - new Date(a.data_encerramento))
                .map((card, index) => (
                  <div 
                    key={card.id}
                    onClick={() => setViewingCard(card)}
                    className="w-full bg-white/5 border border-white/10 hover:bg-primary/10 hover:border-primary/30 p-3 grid grid-cols-12 items-center rounded-md transition-all cursor-pointer group"
                  >
                    <div className="col-span-1 text-center text-white/40 group-hover:text-primary font-mono text-sm">
                      {index + 1}
                    </div>
                    <div className="col-span-7 text-white font-medium truncate pr-4">
                      {card.titulo}
                    </div>
                    <div className="col-span-4 text-right text-white/60 font-mono text-xs group-hover:text-white transition-colors">
                      {card.protocolo}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Detalhes do Chamado Encerrado */}
      {viewingCard && createPortal(
        <div className="fixed inset-0 z-[110] flex items-start justify-center p-2 md:p-6 bg-black/80 backdrop-blur-sm transition-all duration-300 overflow-y-auto">
          <div 
            className="absolute inset-0" 
            onClick={() => setViewingCard(null)} 
          />
          <div className="relative w-full max-w-2xl bg-[#11141d] border border-white/10 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300 flex flex-col mt-10 mb-10 max-h-[85vh]">
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#11141d] rounded-t-2xl z-10">
              <h3 className="text-white font-bold text-lg flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <AlertCircle className="text-primary" size={20} />
                </div>
                Detalhes do Chamado
              </h3>
              <button 
                onClick={() => setViewingCard(null)}
                className="text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-all p-2"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 pt-20 overflow-y-auto custom-scrollbar flex-1 rounded-b-2xl">
              <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                <CardItem
                  card={viewingCard}
                  dadosEscalonamento={dadosEscalonamento}
                  setEditOpen={setEditOpen}
                  setSelectedCard={setSelectedCard}
                  onRefresh={onRefresh}
                  refreshTrigger={refreshTrigger}
                />
              </div>
              <div className="h-10" /> {/* Spacer inferior para garantir respiro */}
            </div>
            
            <div className="p-4 border-t border-white/5 bg-black/20 text-center">
              <p className="text-xs text-white/30 uppercase tracking-widest font-semibold">
                Modo de Visualização • Protocolo {viewingCard.protocolo}
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Painel;