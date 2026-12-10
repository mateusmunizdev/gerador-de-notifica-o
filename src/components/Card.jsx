import { useState } from "react";
import { saudacoes } from "../utils/saudacoes";
import { toast } from "react-toastify";
import {
  Earth,
  EthernetPort,
  SatelliteDish,
  MapPin,
  Pill,
  TriangleAlert,
  UsersRound,
  Binoculars,
  ScreenShare,
  MessageSquareMore,
  Airplay,
  BellRing,
  Phone,
  ChartBarDecreasing,
  Tag,
  Network,
  User,
  Server,
} from "lucide-react";

const Card = () => {
  const [typeCard, setTypeCard] = useState("desk");
  const [cardDesk, setCardDesk] = useState("");
  const [cardTelegram, setCardTelegram] = useState("");
  const [cidade, setCidade] = useState("");
  const [tipoConexao, setTipoConexao] = useState("");
  const [redeAfetada, setRedeAfetada] = useState("");
  const [descricaoRede, setDescricaoRede] = useState("");
  const [localizacao, setLocalizacao] = useState("");
  const [ocorrencia, setOcorrencia] = useState("");
  const [qtdAfetados, setQtdAfetados] = useState("");
  const [observacao, setObservacao] = useState("");
  const [setor, setSetor] = useState("");
  const [olt, setOlt] = useState("");

  const [descricaoTelegram, setDescricaoTelegram] = useState("");
  const [tipoConexaoBitrix, setTipoConexaoBitrix] = useState("");
  const [oltBitrix, setOltBitrix] = useState("");
  const [chamado, setChamado] = useState("");
  const [protocolo, setProtocolo] = useState("");
  const [status, setStatus] = useState("");
  const [clientesAfetados, setClientesAfetados] = useState("");

  const [errors, setErrors] = useState({});



  const limparFormsDesk = () => {
    setCidade("");
    setTipoConexao("");
    setRedeAfetada("");
    setDescricaoRede("");
    setLocalizacao("");
    setOcorrencia("");
    setQtdAfetados("");
    setObservacao("");
    setSetor("");
    setOlt("");
    setErrors({});
  };

  const limparTelegram = () => {
    setDescricaoTelegram("");
    setTipoConexaoBitrix("");
    setOltBitrix("");
    setChamado("");
    setProtocolo("");
    setStatus("");
    setClientesAfetados("");
    setErrors({});
  };

  const clearError = (field) => {
    setErrors((prev) => ({ ...prev, [field]: false }));
  };

  let cabecalho = ``;

  if (redeAfetada === "SETOR") {
    cabecalho = `${cidade.toUpperCase()} - ${redeAfetada} ${setor.toUpperCase()} - ${ocorrencia.toUpperCase()}`;
  } else if (redeAfetada === "CTO") {
    cabecalho = `${cidade.toUpperCase()} - ${redeAfetada} ${descricaoRede.toUpperCase()} - ${ocorrencia.toUpperCase()}`;
  } else if (redeAfetada === "PON") {
    cabecalho = `${cidade.toUpperCase()} - SETOR ${setor.toUpperCase()} - ${redeAfetada} ${descricaoRede.toUpperCase()} - ${ocorrencia.toUpperCase()}`;
  } else if (tipoConexao === "radio") {
    cabecalho = `${cidade.toUpperCase()} - ${redeAfetada} ${descricaoRede.toUpperCase()} - ${ocorrencia.toUpperCase()}`;
  }

  const handleSubmitDesk = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!cidade.trim()) newErrors.cidade = true;
    if (!tipoConexao) newErrors.tipoConexao = true;
    if (!redeAfetada) newErrors.redeAfetada = true;
    if (redeAfetada === "SETOR" && !setor.trim()) newErrors.setor = true;
    if (redeAfetada !== "SETOR" && !descricaoRede.trim())
      newErrors.descricaoRede = true;
    if (!localizacao.trim()) newErrors.localizacao = true;
    if (!ocorrencia) newErrors.ocorrencia = true;


    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warn("Preencha todos os campos obrigatórios");
      return;
    }

    const oltValor = tipoConexao === "fibra" ? olt.trim() : "";

    const linhasDesk = [
      cabecalho,
      `${saudacoes()}, por gentileza realizar a tratativa da ocorrência acima:`,
      ...(oltValor ? [`OLT: ${oltValor}`] : []),
      `Localização: ${localizacao}`,
      `Clientes afetados: ${qtdAfetados}`,
      ...(observacao !== "" ? [`Observação: ${observacao}`] : []),
      `Evidências em anexo:`,
    ];
    const cardDesk = linhasDesk.join("\n");

    setCardDesk(cardDesk);
    setDescricaoTelegram(cabecalho);
    setTipoConexaoBitrix(tipoConexao);
    setOltBitrix(oltValor);
    setClientesAfetados(qtdAfetados);
    limparFormsDesk();
    toast.success("Desk gerado com sucesso!");
  };

  const handleSubmitTelegram = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!descricaoTelegram.trim()) newErrors.descricaoTelegram = true;
    //if (!npAtiva) newErrors.npAtiva = true;
    if (!chamado) newErrors.chamado = true;
    if (chamado === "SIM" && !protocolo.trim()) newErrors.protocolo = true;
    if (!status) newErrors.status = true;
    if (!clientesAfetados.trim()) newErrors.clientesAfetados = true;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.warning("Preencha os campos obrigatórios destacados em vermelho.");
      return;
    }

    const oltBitrixValor = tipoConexaoBitrix === "fibra" ? oltBitrix.trim() : "";

    const linhasTelegram = [
      `DESCRIÇÃO: ${descricaoTelegram}`,
      ...(oltBitrixValor ? [`OLT: ${oltBitrixValor}`] : []),
      `CHAMADO: ${chamado}`,
      ...(chamado === "SIM" ? [`PROTOCOLO: ${protocolo}`] : []),
      `STATUS: ${status}`,
      `CLIENTES AFETADOS: ${clientesAfetados}`,
      chamado === "SIM" ? `SUPERVISOR: @` : `SUPERVISOR:`,
    ];
    const cardTelegram = linhasTelegram.join("\n");

    setCardTelegram(cardTelegram);
    limparTelegram();
    toast.success("Mensagem gerada com sucesso!");
  };

  const copiarCardDesk = () => {
    if (cardDesk.trim() === "") {
      toast.error("Nada a copiar!");
      return;
    }

    navigator.clipboard.writeText(cardDesk).then(
      () => {
        toast.success("Card Telegram copiado com sucesso!");
      },
      (err) => {
        console.log(err);
        toast.error("Erro ao copiar o card Telegram.");
      }
    );
  };

  const copiarCardTelegram = () => {
    if (cardTelegram.trim() === "") {
      toast.error("Nada a copiar!");
      return;
    }

    navigator.clipboard.writeText(cardTelegram).then(
      () => {
        toast.success("Card Telegram copiado com sucesso!");
      },
      (err) => {
        console.log(err);
        toast.error("Erro ao copiar o card Telegram.");
      }
    );
  };

  const limparCardDesk = () => {
    if (cardDesk === "") {
      toast.warn("Nada para limpar");
      return;
    }
    setCardDesk("");
    toast.success("O card foi limpo com sucesso!");
  };

  const limparCardTelegram = () => {
    if (cardTelegram === "") {
      toast.warn("Nada para limpar");
      return;
    }
    setCardTelegram("");
    toast.success("O card foi limpo com sucesso!");
  };



  const errorClass = "bg-red-500/10 border-red-500/50 hover:border-red-500 focus:border-red-500 transition-all";
  const normalClass = "bg-black/40 border-primary/20 hover:border-primary/40 focus:border-primary text-white transition-all";

  return (
    <div
      className="min-h-screen bg-linear-to-tr from-[#05070d] via-[#111a2d] to-[#030508] p-4"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header com Toggle */}
        <div className="text-center mb-4 animate-fadeIn">
          <h1 className="text-2xl font-black text-white mb-3 flex justify-center items-center gap-3">
            <Airplay /> <span>Gera Card</span>
          </h1>
          <div className="inline-flex bg-white/10 backdrop-blur-lg rounded-xl p-1 border border-white/20">
            <button
              onClick={() => {
                setTypeCard("desk");
                setErrors({});
              }}
              className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300  flex items-center gap-2 ${typeCard === "desk"
                ? "bg-primary text-white shadow-lg"
                : "text-white/70 hover:text-white"
                }`}
            >
              <ScreenShare size={20} /> <span>DESK</span>
            </button>
            <button
              onClick={() => {
                setTypeCard("telegram");
                setErrors({});
              }}
              className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2 ${typeCard === "telegram"
                ? "bg-primary text-white shadow-lg"
                : "text-white/70 hover:text-white"
                }`}
            >
              <MessageSquareMore size={20} />
              <span>BITRIX</span>
            </button>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="flex flex-col justify-center md:flex-row gap-4">
          {/* Formulário - Ocupa 2 colunas */}
          <div className=" flex-[2] lg:col-span-2">
            <div className="bg-black/60 backdrop-blur-lg rounded-xl p-5 shadow-2xl border border-white/5 animate-slideInLeft h-full">
              {typeCard === "desk" ? (
                <div className="space-y-4 h-fit">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    Card para DESK
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Cidade */}
                    <label className="block group">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2 ">
                        <Earth size={18} />
                        <span>Cidade</span>
                      </div>
                      <input
                        value={cidade}
                        onChange={(e) => {
                          setCidade(e.target.value);
                          clearError("cidade");
                        }}
                        type="text"
                        placeholder="Digite o nome da cidade..."
                        className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.cidade ? errorClass : normalClass}`}
                      />
                    </label>

                    {/* Tipo de Conexão */}
                    <label className="block group">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2 ">
                        <EthernetPort size={18} /> <span>Tipo de Conexão</span>
                      </div>
                      <select
                        value={tipoConexao}
                        onChange={(e) => {
                          const valor = e.target.value;
                          setTipoConexao(valor);
                          setTipoConexaoBitrix(valor);
                          setRedeAfetada("");
                          setDescricaoRede("");
                          if (valor !== "fibra") {
                            setOlt("");
                            setOltBitrix("");
                          }
                          clearError("tipoConexao");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.tipoConexao ? errorClass : normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --Selecione--
                        </option>
                        <option value="fibra" className="bg-slate-800">
                          Fibra
                        </option>
                        <option value="radio" className="bg-slate-800">
                          Rádio
                        </option>
                      </select>
                    </label>

                    {tipoConexao === "fibra" && (
                      <label className="block group">
                        <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                          <Network size={18} /> <span>Informe o setor</span>
                        </div>
                        <input
                          value={setor}
                          onChange={(e) => {
                            setSetor(e.target.value);
                            clearError("setor");
                          }}
                          type="text"
                          placeholder="Exemplo: A ..."
                          className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.setor ? errorClass : normalClass}`}
                        />
                      </label>
                    )}

                    {tipoConexao !== "" && (
                      <label className="block group">
                        <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2 ">
                          <SatelliteDish size={18} /> <span>Rede</span>
                        </div>
                        {tipoConexao === "fibra" ? (
                          <select
                            value={redeAfetada}
                            onChange={(e) => {
                              setRedeAfetada(e.target.value);
                              clearError("redeAfetada");
                            }}
                            className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.redeAfetada ? errorClass : normalClass}`}
                          >
                            <option value="" className="bg-slate-800">
                              --Selecione--
                            </option>
                            <option value="CTO" className="bg-slate-800">
                              CTO
                            </option>
                            <option value="PON" className="bg-slate-800">
                              PON
                            </option>
                            <option value="SETOR" className="bg-slate-800">
                              TODO O SETOR
                            </option>
                          </select>
                        ) : (
                          <select
                            value={redeAfetada}
                            onChange={(e) => {
                              setRedeAfetada(e.target.value);
                              clearError("redeAfetada");
                            }}
                            className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.redeAfetada ? errorClass : normalClass}`}
                          >
                            <option value="" className="bg-slate-800">
                              --Selecione--
                            </option>
                            <option
                              value="PONTO DE ACESSO"
                              className="bg-slate-800"
                            >
                              PONTO DE ACESSO
                            </option>
                            <option value="ENLACE" className="bg-slate-800">
                              ENLACE
                            </option>
                            <option value="BNG" className="bg-slate-800">
                              BNG
                            </option>
                          </select>
                        )}
                      </label>
                    )}

                    {/* Descrição da rede */}
                    {redeAfetada !== "SETOR" && redeAfetada !== "" && (
                      <label className="block group md:col-span-2">
                        <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                          <Pill size={18} /> <span>Descrição da rede</span>
                        </div>
                        <input
                          value={descricaoRede}
                          onChange={(e) => {
                            setDescricaoRede(e.target.value);
                            clearError("descricaoRede");
                          }}
                          type="text"
                          placeholder="Exemplo: VJT AA.1.1.1 ... Online-5Ghz ...."
                          className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.descricaoRede ? errorClass : normalClass}`}
                        />
                      </label>
                    )}

                    {/* OLT (exibido apenas quando tipo de conexão for Fibra) */}
                    {tipoConexao === "fibra" && (
                      <label className="block group md:col-span-2">
                        <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                          <Server size={18} />
                          <span>OLT</span>
                        </div>
                        <input
                          value={olt}
                          onChange={(e) => setOlt(e.target.value)}
                          type="text"
                          placeholder="Digite o nome da OLT..."
                          className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${normalClass}`}
                        />
                      </label>
                    )}

                    {/* Localização */}
                    <label className="block group md:col-span-2">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2 ">
                        <MapPin size={18} />
                        <span> Localização</span>
                      </div>
                      <input
                        value={localizacao}
                        onChange={(e) => {
                          setLocalizacao(e.target.value);
                          clearError("localizacao");
                        }}
                        type="text"
                        placeholder="Digite a localização do incidente"
                        className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.localizacao ? errorClass : normalClass}`}
                      />
                    </label>

                    {/* Ocorrência */}
                    <label className="block group">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <TriangleAlert size={18} /> <span>Ocorrência</span>
                      </div>
                      <select
                        value={ocorrencia}
                        onChange={(e) => {
                          setOcorrencia(e.target.value);
                          clearError("ocorrencia");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.ocorrencia ? errorClass : normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --Selecione--
                        </option>
                        <option value="SEM SINAL" className="bg-slate-800">
                          Sem sinal
                        </option>
                        <option value="SINAL BAIXO" className="bg-slate-800">
                          Sinal baixo
                        </option>
                        <option value="TROCA DE POSTE" className="bg-slate-800">
                          Troca de poste
                        </option>
                        <option value="CTO SEM TAMPA" className="bg-slate-800">
                          CTO sem tampa
                        </option>
                        <option
                          value="CTO SEM NOMENCLATURA"
                          className="bg-slate-800"
                        >
                          CTO sem nomenclatura
                        </option>
                        <option value="FIBRA ROMPIDA" className="bg-slate-800">
                          Fibra rompida
                        </option>
                        <option value="INDISPONIVEL" className="bg-slate-800">
                          Indisponível
                        </option>
                        <option value="PORTA OFF" className="bg-slate-800">
                          Porta off
                        </option>
                        <option value="REALOCAR CTO" className="bg-slate-800">
                          Realocar CTO
                        </option>
                        <option value="REFLETÂNCIA" className="bg-slate-800">
                          Refletância
                        </option>

                      </select>
                    </label>

                    {/* Clientes Afetados */}
                    <label className="block group">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <UsersRound size={18} /> <span>Clientes Afetados</span>
                      </div>
                      <input
                        value={qtdAfetados}
                        onChange={(e) => {
                          setQtdAfetados(e.target.value);
                        }}
                        onWheel={(e) => e.target.blur()}
                        type="number"
                        placeholder="Quantidade de clientes afetados"
                        className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${normalClass}`}
                      />
                    </label>

                    {/* Observação */}
                    <label className="block group md:col-span-2">
                      <div className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <Binoculars size={18} /> <span>Observação</span>
                      </div>
                      <textarea
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        placeholder="Digite sua observação"
                        rows={2}
                        className={`w-full p-2 text-sm rounded-lg border focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none ${normalClass}`}
                      ></textarea>
                    </label>
                  </div>

                  {/* Botão Enviar */}
                  <button
                    onClick={handleSubmitDesk}
                    className="w-full uppercase bg-primary hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform active:scale-95 mt-3 text-sm"
                  >
                    Gerar card DESK
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    Card para Bitrix
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Descrição */}
                    <label className="block group md:col-span-2">
                      <span className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <Pill size={18} />
                        <span>Descrição</span>
                      </span>
                      <input
                        value={descricaoTelegram}
                        onChange={(e) => {
                          setDescricaoTelegram(e.target.value);
                          clearError("descricaoTelegram");
                        }}
                        type="text"
                        placeholder="Descrição"
                        className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.descricaoTelegram ? errorClass : normalClass}`}
                      />
                    </label>

                    {/* Tipo de Conexão */}
                    <label className="block group md:col-span-2">
                      <span className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <EthernetPort size={18} />
                        <span>Tipo de Conexão</span>
                      </span>
                      <select
                        value={tipoConexaoBitrix}
                        onChange={(e) => {
                          const valor = e.target.value;
                          setTipoConexaoBitrix(valor);
                          if (valor !== "fibra") setOltBitrix("");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --Selecione--
                        </option>
                        <option value="fibra" className="bg-slate-800">
                          Fibra
                        </option>
                        <option value="radio" className="bg-slate-800">
                          Rádio
                        </option>
                      </select>
                    </label>

                    {/* OLT (exibido apenas quando tipo de conexão for Fibra) */}
                    {tipoConexaoBitrix === "fibra" && (
                      <label className="block group md:col-span-2">
                        <span className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                          <Server size={18} />
                          <span>OLT</span>
                        </span>
                        <input
                          value={oltBitrix}
                          onChange={(e) => setOltBitrix(e.target.value)}
                          type="text"
                          placeholder="Digite o nome da OLT..."
                          className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${normalClass}`}
                        />
                      </label>
                    )}

                    {/* Status N.P<label className="block group">
                      <span className="text-white font-semibold mb-1 flex items-center text-sm gap-2">
                        <BellRing size={18} /> <span>Status N.P</span>
                      </span>
                      <select
                        value={npAtiva}
                        onChange={(e) => {
                            setNpAtiva(e.target.value);
                            clearError("npAtiva");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.npAtiva ? errorClass : normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --selecione--
                        </option>
                        <option value="SIM" className="bg-slate-800">
                          Ativa
                        </option>
                        <option value="NÃO" className="bg-slate-800">
                          Não ativa
                        </option>
                      </select>
                    </label> */}


                    {/* Status Chamado */}
                    <label className="block group">
                      <span className="text-white font-semibold mb-1 flex items-center gap-2 text-sm">
                        <Phone size={18} />
                        <span>Chamado</span>
                      </span>
                      <select
                        value={chamado}
                        onChange={(e) => {
                          setChamado(e.target.value);
                          clearError("chamado");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.chamado ? errorClass : normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --selecione--
                        </option>
                        <option value="SIM" className="bg-slate-800">
                          Aberto
                        </option>
                        <option value="NÃO" className="bg-slate-800">
                          Não aberto
                        </option>
                      </select>
                    </label>


                    {/* Status */}
                    <label className="block group">
                      <span className="text-white font-semibold mb-1 flex items-center gap-2 text-sm">
                        <ChartBarDecreasing size={18} />
                        <span> Status</span>
                      </span>
                      <select
                        value={status}
                        onChange={(e) => {
                          setStatus(e.target.value);
                          clearError("status");
                        }}
                        className={`w-full p-2 text-sm rounded-lg border text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 cursor-pointer ${errors.status ? errorClass : normalClass}`}
                      >
                        <option value="" className="bg-slate-800">
                          --Selecione--
                        </option>
                        <option
                          value="AGUARDANDO ATENDIMENTO"
                          className="bg-slate-800"
                        >
                          Aguardando atendimento
                        </option>
                        <option
                          value="AGUARDANDO EVIDENCIAS"
                          className="bg-slate-800"
                        >
                          Aguardando evidências
                        </option>
                        <option value="RESOLVIDO" className="bg-slate-800">
                          Resolvido
                        </option>
                        <option value="EM ANDAMENTO" className="bg-slate-800">
                          Em andamento
                        </option>
                      </select>
                    </label>

                    {/* Protocolo */}
                    {chamado === "SIM" && (
                      <label className="block group md:col-span-2">
                        <span className="text-white font-semibold mb-1 flex items-center gap-2 text-sm">
                          <Tag size={18} />
                          <span>Protocolo</span>
                        </span>
                        <input
                          value={protocolo}
                          onChange={(e) => {
                            setProtocolo(e.target.value);
                            clearError("protocolo");
                          }}
                          type="text"
                          placeholder="Digite o protocolo do chamado"
                          className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.protocolo ? errorClass : normalClass}`}
                        />
                      </label>
                    )}



                    <label className="block group md:col-span-2">
                      <span className="text-white font-semibold mb-1 flex items-center gap-2 text-sm">
                        <User size={18} />
                        <span>Quantidade de clientes afetados</span>
                      </span>
                      <input
                        value={clientesAfetados}
                        onChange={(e) => {
                          setClientesAfetados(e.target.value);
                          clearError("clientesAfetados");
                        }}
                        type="number"
                        onWheel={(e) => e.target.blur()}
                        placeholder="Digite a quantidade de afetados"
                        className={`w-full p-2 text-sm rounded-lg border text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 ${errors.clientesAfetados ? errorClass : normalClass}`}
                      />
                    </label>
                  </div>

                  {/* Botão Enviar */}
                  <button
                    onClick={handleSubmitTelegram}
                    className="w-full uppercase bg-primary hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform active:scale-95 mt-3 text-sm"
                  >
                    Gerar Card Bitrix
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Preview/Info - Ocupa 1 coluna */}
          <div className=" flex-1 bg-black/60 backdrop-blur-lg rounded-xl p-4 shadow-2xl border border-white/5 animate-slideInRight">
            <h3 className="text-lg font-bold text-white mb-1  flex items-center gap-2">
              Preview card Desk
            </h3>
            <div className="text-white/80 leading-relaxed text-sm">
              {cardDesk === "" ? (
                <p className="mb-3 bg-black/40 border border-white/5 p-8 text-center rounded-lg text-white/20 italic select-none">
                  Vazio
                </p>
              ) : (
                <><div className=" whitespace-pre-line text-xs bg-black/40 border border-white/5 p-3 rounded-lg hover:bg-black/50 transition-all duration-300 cursor-pointer text-wrap">
                  {cardDesk}

                </div> <div className="mt-2 flex items-center gap-2" >                    <button
                  onClick={copiarCardDesk}
                  className="w-full bg-primary uppercase hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform active:scale-95 mt-3 text-sm"
                >
                  Copiar
                </button>
                    <button
                      onClick={limparCardDesk}
                      className="w-full bg-white/5 hover:bg-white/10 uppercase text-white/60 hover:text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform active:scale-95 mt-3 text-sm border border-white/5"
                    >
                      Limpar
                    </button>
                  </div></>
              )}

              <h3 className="text-lg font-bold text-white mb-1 mt-3 flex items-center gap-2">
                Preview card Bitrix
              </h3>
              <div className="text-white/80 leading-relaxed text-sm">   {cardTelegram === "" ? (
                <p className="mb-3 bg-black/40 border border-white/5 p-8 text-center rounded-lg text-white/20 italic select-none">
                  Vazio
                </p>
              ) : (
                <><div className=" whitespace-pre-line text-xs bg-black/40 border border-white/5 p-3 rounded-lg hover:bg-black/50 transition-all duration-300 cursor-pointer text-wrap">
                  {cardTelegram}

                </div> <div className="mt-2 flex items-center gap-2" >  <button
                  onClick={copiarCardTelegram}
                  className="w-full bg-primary uppercase hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform active:scale-95 mt-3 text-sm"
                >
                  Copiar
                </button>
                    <button
                      onClick={limparCardTelegram}
                      className="w-full bg-white/5 hover:bg-white/10 uppercase text-white/60 hover:text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform active:scale-95 mt-3 text-sm border border-white/5"
                    >
                      Limpar
                    </button>
                  </div></>

              )}</div>


            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;
