
import { useState } from "react";
import { Bot, Cpu, TriangleAlert, Tag, Sparkles, Copy, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

const OutputCard = () => {

  const [problema, setProblema] = useState("");

  const [descricao, setDescricao] = useState("");
  const [loading, setLoading] = useState(false);

  const normalClass = "bg-white/20 border-white/30 hover:bg-white/25";

  async function gerarDescricao() {
    if ( !problema ) {
      toast.warn("Preencha a descrição!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/.netlify/functions/gerar-descricao", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          problema,
          contexto: descricao
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Erro ao gerar descrição");
      }

      const data = await res.json();
      setDescricao(data.descricao);
      toast.success("Descrição gerada com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Erro ao conectar com a IA.");
    } finally {
      setLoading(false);
    }
  }

  const copiarDescricao = () => {
    if (!descricao) return;
    navigator.clipboard.writeText(descricao);
    toast.success("Copiado para a área de transferência!");
  };

  const limparTudo = () => {
    
    setProblema("");
  
    setDescricao("");
    toast.success("Campos limpos!");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="relative text-center mb-8 animate-fadeIn">
          <span className="absolute top-0 right-0 bg-yellow-500/20 text-yellow-300 text-xs px-2 py-1 rounded-bl-lg rounded-tr-lg border border-yellow-500/50 shadow-md shadow-yellow-500/20 animate-pulse">Ambiente de Testes</span>
          <h1 className="text-3xl font-black text-white mb-3 flex justify-center items-center gap-3">
            <Bot size={32} /> <span>Assistente Virtual</span>
          </h1>
          <p className="text-white/60">Gere descrições técnicas assistidas por inteligência artificial</p>
        </div>

        <div className="flex flex-col  gap-6">
          {/* Form Section */}
          <div className="flex-1 lg:flex-2">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl border border-white/20 animate-slideInLeft h-full">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-purple-400" />
                <span>Assistente Virtual</span>
              </h2>

              <div className="space-y-4">
                <label className="block group">
                  <div className="text-white font-semibold mb-2 flex items-center text-sm gap-2">
                    <Tag size={18} className="text-purple-300" />
                    <span>Sua descrição</span>
                  </div>
                  <textarea
                
                    value={problema}
                    onChange={(e) => setProblema(e.target.value)}
                    placeholder="Me peça informações sobre o problema ou me dê informações sobre o problema..."
                    className={`w-full h-32 p-3 text-sm rounded-lg border text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300 ${normalClass}`}
                  />
                </label>

              

              

                <div className="pt-4">
                  <button 
                    onClick={gerarDescricao}
                    disabled={loading}
                    className=" bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-purple-500/25 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Gerando...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={20} />
                        <span>Gerar Resposta</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="flex-1">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl border border-white/20 animate-slideInRight h-full flex flex-col">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                Preview de Resposta
              </h3>
              
              <div className="flex-1 bg-black/20 rounded-xl p-4 border border-white/10 min-h-[200px] text-white/90 text-sm leading-relaxed whitespace-pre-wrap">
                {descricao || (
                  <span className="text-white/30 italic">
                    A descrição gerada pela IA aparecerá aqui...
                  </span>
                )}
              </div>

              {descricao && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={copiarDescricao}
                    className=" bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-500/30 font-semibold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <Copy size={18} /> Copiar
                  </button>
                  <button
                    onClick={limparTudo}
                    className=" bg-red-500/20 text-red-300 border border-red-500/50 hover:bg-red-500/30 font-semibold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <Trash2 size={18} /> Limpar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutputCard;
