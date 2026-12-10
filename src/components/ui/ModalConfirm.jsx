import { createPortal } from "react-dom";
import { X, AlertCircle } from "lucide-react";

const ModalConfirm = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirmar", cancelText = "Cancelar", type = "danger", className = "" }) => {
  if (!isOpen) return null;

  const typeColors = {
    danger: "from-red-500 to-rose-600 shadow-red-500/20 text-white",
    warning: "from-amber-500 to-orange-600 shadow-amber-500/20 text-white",
    primary: "from-primary to-blue-600 shadow-primary/20 text-white",
  };

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 ${className}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-[#11141d] border border-white/10 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-xl bg-gradient-to-br ${typeColors[type] || typeColors.danger}`}>
              <AlertCircle size={24} />
            </div>
            <button 
              onClick={onClose}
              className="text-white/40 hover:text-white transition-colors p-1 cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-white/60 text-sm leading-relaxed">
            {message}
          </p>
        </div>
        
        <div className="flex gap-3 p-6 pt-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/5 text-white/70 font-semibold hover:bg-white/10 transition-all border border-white/5 active:scale-95 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold transition-all active:scale-95 hover:opacity-90 cursor-pointer"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ModalConfirm;
