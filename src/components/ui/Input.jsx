export const Input = ({value, onChange, placeholder,type})=>{
    return (
        <input
         type={type}
         value={value}
         onChange={onChange}
         placeholder={placeholder}
         className="w-full rounded-lg font-light bg-slate-800 border border-slate-600 text-white px-4 py-2 focus:ring-2 focus:ring-primary outline-none transition-all"
         />
    );
};

export const Select = ({value, onChange, options})=>{
    return (
        <select
         value={value}
         onChange={onChange}
         className="w-full rounded-lg bg-slate-800 border border-slate-600 text-white px-4 py-2 focus:ring-2 focus:ring-primary outline-none transition-all"
         >
            <option value="">Selecione...</option>
            {options.map((option, index)=> (
                <option key={index} value={option.value}>{option.label}</option>
            ))}
         </select>
    );
};