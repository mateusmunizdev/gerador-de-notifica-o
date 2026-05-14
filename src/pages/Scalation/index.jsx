import Form from "../../components/Form";
import { useState, useEffect, useCallback } from "react";
import { Workflow, RefreshCcw, Clock } from "lucide-react";
import Painel from "../../components/Painel";


const Scalation = () => {
    const [open, setOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [refreshInterval, setRefreshInterval] = useState(1800000); // Default 30 min
    const [isLoading, setIsLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    const handleRefresh = useCallback(() => {
      setRefreshTrigger(prev => prev + 1);
    }, []);

    const handleLoadingChange = useCallback((loading) => {
      setIsLoading(loading);
      if (!loading) {
        setLastUpdated(new Date());
      }
    }, []);

    useEffect(() => {
      if (refreshInterval === 0) return;

      const interval = setInterval(() => {
        handleRefresh();
      }, refreshInterval);

      return () => clearInterval(interval);
    }, [refreshInterval, handleRefresh]);
   
    return (
        <div className="min-h-screen bg-linear-to-tr from-[#05070d] via-[#111a2d] to-[#030508] p-4">
           <Form open={open} setOpen={setOpen} />
        
          <div className="fade-in w-full flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-white/10 pb-4 gap-4">
             <div className="flex flex-col">
                <h1 className="text-2xl font-bold text-primary flex items-center gap-3">
                  <Workflow size={28} /> <span>Escalation Serviços Técnicos</span>
                </h1>
             </div>
             
             <div className="flex items-center gap-2 w-full md:w-auto">
               <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-md p-2">
                 <Clock size={14} className="text-white/40" />
                 <select 
                   value={refreshInterval}
                   onChange={(e) => setRefreshInterval(Number(e.target.value))}
                   className="bg-transparent text-white text-xs focus:outline-none cursor-pointer pr-1"
                   title="Intervalo de atualização"
                 >
                   <option value={0} className="bg-[#111a2d]">Manual</option>
                   <option value={5000} className="bg-[#111a2d]">5s</option>
                   <option value={600000} className="bg-[#111a2d]">10m</option>
                   <option value={1800000} className="bg-[#111a2d]">30m</option>
                   <option value={3600000} className="bg-[#111a2d]">1h</option>
                 </select>
               </div>

               <div className="flex flex-col items-end gap-1">
                 <button 
                   onClick={handleRefresh}
                   disabled={isLoading}
                   className="flex items-center justify-center p-2 bg-white/5 hover:bg-white/10 text-white rounded-md border border-white/10 transition-all cursor-pointer group disabled:opacity-50"
                   title={`Atualizar agora (Última: ${lastUpdated.toLocaleTimeString()})`}
                 >
                   <RefreshCcw size={16} className={`text-primary ${isLoading ? "animate-spin" : "group-active:rotate-180"}`} />
                 </button>
                 
               </div>

               <div className="h-8 w-[1px] bg-white/10 mx-1 hidden md:block"></div>

               <button 
                 onClick={() => setOpen(true)} 
                 className="flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/80 transition-all font-semibold text-sm cursor-pointer shadow-lg shadow-primary/20"
               >
                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                   <line x1="12" y1="5" x2="12" y2="19"></line>
                   <line x1="5" y1="12" x2="19" y2="12"></line>
                 </svg>
                 Novo Chamado
               </button>
             </div>
          </div>
           <div className="fade-in w-full">
             <Painel 
               refreshTrigger={refreshTrigger} 
               onLoadingChange={handleLoadingChange} 
               onRefresh={handleRefresh}
             />
           </div>
        </div>
    );
};

export default Scalation;