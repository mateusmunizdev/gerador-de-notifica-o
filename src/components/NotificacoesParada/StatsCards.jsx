import { AlertTriangle, CheckCircle2, Clock, Radio, Users } from "lucide-react";

export default function StatsCards({
  totalAtivas = 0,
  totalClientesImpactados = 0,
  noPrazo = 0,
  expiradas = 0,
  totalEncerradas = 0,
  filtroAtivas = "todas",
  onSelectFiltroAtivas,
  abaAtiva = "ativas",
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 xl:gap-5 mb-6">
      {/* 1. Ativas Totais */}
      <div
        onClick={() => abaAtiva === "ativas" && onSelectFiltroAtivas("todas")}
        className={`p-4 xl:p-6 rounded-2xl bg-[#0b101b]/80 border transition-all cursor-pointer backdrop-blur-md ${
          abaAtiva === "ativas" && filtroAtivas === "todas"
            ? "border-primary shadow-lg shadow-primary/10 ring-1 ring-primary/40"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs xl:text-sm text-white/50 font-medium">Paradas Ativas</span>
          <div className="p-2 xl:p-3 rounded-xl bg-primary/20 text-primary">
            <Radio size={16} className={`xl:w-5 xl:h-5 ${totalAtivas > 0 ? "animate-pulse" : ""}`} />
          </div>
        </div>
        <div className="mt-2 xl:mt-3 flex items-baseline gap-2">
          <span className="text-2xl xl:text-4xl font-extrabold text-white font-mono">
            {totalAtivas}
          </span>
          <span className="text-[11px] xl:text-sm text-white/40">em andamento</span>
        </div>
      </div>

      {/* 2. Clientes Impactados */}
      <div className="p-4 xl:p-6 rounded-2xl bg-[#0b101b]/80 border border-white/10 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span className="text-xs xl:text-sm text-white/50 font-medium">Clientes Impactados</span>
          <div className={`p-2 xl:p-3 rounded-xl ${totalClientesImpactados > 0 ? "bg-amber-500/20 text-amber-400" : "bg-white/5 text-white/40"}`}>
            <Users size={16} className="xl:w-5 xl:h-5" />
          </div>
        </div>
        <div className="mt-2 xl:mt-3 flex items-baseline gap-2">
          <span className={`text-2xl xl:text-4xl font-extrabold font-mono ${totalClientesImpactados > 0 ? "text-amber-400" : "text-white/60"}`}>
            {Number(totalClientesImpactados).toLocaleString("pt-BR")}
          </span>
          <span className="text-[11px] xl:text-sm text-white/40">sem conexão</span>
        </div>
      </div>

      {/* 2. No Prazo */}
      <div
        onClick={() => abaAtiva === "ativas" && onSelectFiltroAtivas("no_prazo")}
        className={`p-4 xl:p-6 rounded-2xl bg-[#0b101b]/80 border transition-all cursor-pointer backdrop-blur-md ${
          abaAtiva === "ativas" && filtroAtivas === "no_prazo"
            ? "border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs xl:text-sm text-white/50 font-medium">No Prazo</span>
          <div className="p-2 xl:p-3 rounded-xl bg-emerald-500/20 text-emerald-400">
            <Clock size={16} className="xl:w-5 xl:h-5" />
          </div>
        </div>
        <div className="mt-2 xl:mt-3 flex items-baseline gap-2">
          <span className="text-2xl xl:text-4xl font-extrabold text-emerald-400 font-mono">
            {noPrazo}
          </span>
          <span className="text-[11px] xl:text-sm text-white/40">dentro da previsão</span>
        </div>
      </div>

      {/* 3. Expiradas */}
      <div
        onClick={() => abaAtiva === "ativas" && onSelectFiltroAtivas("expiradas")}
        className={`p-4 xl:p-6 rounded-2xl bg-[#0b101b]/80 border transition-all cursor-pointer backdrop-blur-md ${
          abaAtiva === "ativas" && filtroAtivas === "expiradas"
            ? "border-red-500 shadow-lg shadow-red-500/20 ring-1 ring-red-500/50"
            : expiradas > 0
            ? "border-red-500/40 bg-red-500/5 hover:border-red-500/60"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs xl:text-sm text-white/50 font-medium">Expiradas</span>
          <div
            className={`p-2 xl:p-3 rounded-xl ${
              expiradas > 0
                ? "bg-red-500/20 text-red-400 animate-pulse"
                : "bg-white/5 text-white/40"
            }`}
          >
            <AlertTriangle size={16} className="xl:w-5 xl:h-5" />
          </div>
        </div>
        <div className="mt-2 xl:mt-3 flex items-baseline gap-2">
          <span
            className={`text-2xl xl:text-4xl font-extrabold font-mono ${
              expiradas > 0 ? "text-red-400" : "text-white/60"
            }`}
          >
            {expiradas}
          </span>
          <span className="text-[11px] xl:text-sm text-white/40">previsão vencida</span>
        </div>
      </div>

      {/* 4. Encerradas */}
      <div className="p-4 xl:p-6 rounded-2xl bg-[#0b101b]/80 border border-white/10 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span className="text-xs xl:text-sm text-white/50 font-medium">Normalizadas</span>
          <div className="p-2 xl:p-3 rounded-xl bg-white/5 text-slate-300">
            <CheckCircle2 size={16} className="xl:w-5 xl:h-5" />
          </div>
        </div>
        <div className="mt-2 xl:mt-3 flex items-baseline gap-2">
          <span className="text-2xl xl:text-4xl font-extrabold text-slate-300 font-mono">
            {totalEncerradas}
          </span>
          <span className="text-[11px] xl:text-sm text-white/40">encerradas</span>
        </div>
      </div>
    </div>
  );
}
