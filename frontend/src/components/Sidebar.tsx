import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search as SearchIcon,
  Shield,
  Network,
  BarChart3,
  FileText,
  Bot,
  Bell,
  Settings,
  User,
  Target,
  Zap,
} from "lucide-react";

const operations = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/investigations", icon: SearchIcon, label: "APK Investigations" },
  { to: "/threat-intelligence", icon: Shield, label: "Threat Intelligence" },
  { to: "/campaigns", icon: Target, label: "Campaign Detection" },
  { to: "/relationship-graph", icon: Network, label: "Relationship Graph" },
  { to: "/risk-analytics", icon: BarChart3, label: "Risk Analytics" },
  { to: "/reports", icon: FileText, label: "Reports" },
  { to: "/ai-assistant", icon: Bot, label: "AI Assistant" },
];

const workspace = [
  { to: "/alerts", icon: Bell, label: "Alert Center" },
  { to: "/settings", icon: Settings, label: "Settings" },
  { to: "/profile", icon: User, label: "User Profile" },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[220px] bg-[#0b1120] border-r border-white/[0.06] flex flex-col z-50">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        <div>
          <div className="text-[10px] font-semibold tracking-[0.15em] text-slate-500 uppercase">
            Aegis
          </div>
          <div className="text-sm font-bold text-white leading-tight">
            APK Intelligence
          </div>
        </div>
      </div>

      {/* Operations */}
      <div className="flex-1 overflow-y-auto py-4 px-3">
        <div className="text-[10px] font-semibold tracking-[0.15em] text-slate-500 uppercase mb-2 px-2">
          Operations
        </div>
        <nav className="space-y-0.5">
          {operations.map((item) => {
            const isActive =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150 relative ${
                  isActive
                    ? "text-cyan-400 bg-cyan-500/[0.08]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-cyan-400 rounded-r-full" />
                )}
                <item.icon
                  size={16}
                  className={
                    isActive
                      ? "text-cyan-400"
                      : "text-slate-500 group-hover:text-slate-400"
                  }
                />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Workspace */}
        <div className="text-[10px] font-semibold tracking-[0.15em] text-slate-500 uppercase mt-6 mb-2 px-2">
          Workspace
        </div>
        <nav className="space-y-0.5">
          {workspace.map((item) => {
            const isActive = location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150 relative ${
                  isActive
                    ? "text-cyan-400 bg-cyan-500/[0.08]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-cyan-400 rounded-r-full" />
                )}
                <item.icon
                  size={16}
                  className={
                    isActive
                      ? "text-cyan-400"
                      : "text-slate-500 group-hover:text-slate-400"
                  }
                />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status */}
      <div className="px-5 py-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-medium text-slate-400">
            SOC Online
          </span>
        </div>
      </div>
    </aside>
  );
}
