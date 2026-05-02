import Form from "../../components/Form";
import { useState } from "react";
import { Workflow } from "lucide-react";
import Painel from "../../components/Painel";


const Scalation = () => {
    const [open, setOpen] = useState(false);
   
    return (
        <div className="min-h-screen bg-linear-to-tr from-[#05070d] via-[#111a2d] to-[#030508] p-4">
           <Form open={open} setOpen={setOpen} />
        
          <div className="fade-in w-full flex justify-between items-center mb-6 border-b border-white/10 pb-4">
             <h1 className="text-2xl font-bold text-primary flex items-center gap-3">
               <Workflow size={28} /> <span>Escalation Serviços Técnicos</span>
             </h1>
             <div className="w-auto">
               <button 
                 onClick={() => setOpen(true)} 
                 className="flex items-center justify-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg hover:bg-primary/80 transition-all font-semibold cursor-pointer"
               >
                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                   <line x1="12" y1="5" x2="12" y2="19"></line>
                   <line x1="5" y1="12" x2="19" y2="12"></line>
                 </svg>
                 Novo Chamado
               </button>
             </div>
          </div>
           <div className="fade-in w-full">
            <Painel />
           </div>
        </div>
    );
};

export default Scalation;