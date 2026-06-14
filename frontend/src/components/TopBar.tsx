import { Search, Zap, Bell, Command } from "lucide-react";
import { useState } from "react";

export default function TopBar() {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="h-14 bg-[#0b1120]/80 backdrop-blur-xl border-b border-white/[0.06] flex items-center px-6 gap-4 sticky top-0 z-40">
      {/* System Status */}
      <div className="flex items-center gap-2 text-xs">
        <Zap size={13} className="text-yellow-400" />
        <span className="font-semibold tracking-[0.12em] uppercase text-slate-300">
          All Systems Operational
        </span>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-xl mx-auto">
        <div
          className={`flex items-center gap-2 bg-white/[0.04] border rounded-lg px-3 py-1.5 transition-all duration-200 ${
            searchFocused
              ? "border-cyan-500/40 bg-white/[0.06] ring-1 ring-cyan-500/20"
              : "border-white/[0.08] hover:border-white/[0.12]"
          }`}
        >
          <Search size={14} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search APKs, hashes, domains, campaigns..."
            className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none flex-1"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          <div className="flex items-center gap-0.5 text-slate-600 text-xs">
            <Command size={11} />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Tier Badge */}
        <div className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-semibold tracking-wider uppercase text-slate-400">
          Tier-1 SOC
        </div>

        {/* Notifications */}
        <button className="relative p-1.5 rounded-md hover:bg-white/[0.04] transition-colors">
          <Bell size={16} className="text-slate-400" />
          <div className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center">
            <span className="text-[9px] font-bold text-white">3</span>
          </div>
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-white/[0.08]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white">
            AK
          </div>
          <div className="hidden lg:block">
            <div className="text-[13px] font-medium text-slate-200 leading-tight">
              A. Kapoor
            </div>
            <div className="text-[11px] text-slate-500 leading-tight">
              Lead Analyst
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
