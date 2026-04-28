const ButtonPrimary = ({label, onClick,disabled}) => {
    return (
        <button 
            onClick={onClick}
            disabled={disabled}
            className="w-full rounded-lg bg-primary text-white font-semibold px-4 py-2 hover:bg-tertiary transition-all"
        >
            {label}
        </button>
    );
};

export const ButtonSecondary = ({label, onClick,disabled}) => {
    return (
        <button 
            onClick={onClick}
            disabled={disabled}
            className="w-full rounded-lg bg-secondary text-white px-4 py-2 hover:bg-tertiary transition-all"
        >
            {label}
        </button>
    );
};

export default ButtonPrimary;