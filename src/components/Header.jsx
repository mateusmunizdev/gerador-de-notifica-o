import { Link, useLocation } from "react-router-dom";
import { LayoutTemplate, Bot, Sparkles, Menu, X, BrainCircuit } from "lucide-react";
import { useState } from "react";

const Header = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (linkItem) => {
    return location.pathname === linkItem.path 
      ? `${linkItem.name === "Meus Cards" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30" : "bg-purple-500/20 text-purple-300 border-purple-500/50 hover:bg-purple-500/30"}`
      : `text-slate-400 hover:text-white  border-white/20 hover:bg-white/5 hover:text-white`;
  };

  const navLinks = [
    { name: "Meus Cards", path: "/", icon: LayoutTemplate },
    { name: "Assistente Virtual", path: "/assistente-virtual", icon: Bot },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/10 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Section */}
          {/* Logo Section */}
          <div className="shrink-0 flex items-center gap-2 group cursor-pointer">
            <div className={`p-2 bg-linear-to-tr rounded-lg group-hover:shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all duration-300 ${
              location.pathname === "/" 
                ? "from-emerald-500 to-teal-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                : "from-purple-600 to-indigo-600 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
            }`}>
              <BrainCircuit className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className={`text-xl font-bold bg-clip-text text-transparent bg-linear-to-r ${
                location.pathname === "/"
                  ? "from-emerald-500 to-teal-500"
                  : "from-purple-500 to-indigo-500"
              }`}>
                CardGen
              </h1>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 border ${isActive(link) }`}
              >
                <link.icon size={18} className="mr-2" />
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div 
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          isMenuOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 bg-slate-900/90 border-t border-white/5 mx-4 mb-4 rounded-xl backdrop-blur-xl">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 border ${isActive(link)}`}
            >
              <link.icon size={20} className="mr-3" />
              {link.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
