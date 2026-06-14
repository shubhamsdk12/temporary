import { useState } from "react";
import { Bell, Check, Trash2, AlertTriangle, Info, Eye, MailOpen } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import { threatAlerts, apkRecords } from "../data/mockData";
import type { ThreatAlert } from "../data/mockData";
import SeverityBadge from "../components/SeverityBadge";

export default function AlertCenter() {
  type AlertFilter = "ALL" | "UNREAD" | "CRITICAL" | "HIGH";

  const [alerts, setAlerts] = useState<ThreatAlert[]>(threatAlerts);
  const [filter, setFilter] = useState<AlertFilter>("ALL");

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return <AlertTriangle size={15} className="text-red-400" />;
      case "HIGH":
        return <AlertTriangle size={15} className="text-orange-400" />;
      case "MEDIUM":
        return <Info size={15} className="text-yellow-400" />;
      case "LOW":
        return <Info size={15} className="text-emerald-400" />;
      default:
        return <Bell size={15} className="text-slate-400" />;
    }
  };

  const markAsRead = (id: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, isRead: true } : alert
      )
    );
  };

  const markAllAsRead = () => {
    setAlerts(prev =>
      prev.map(alert => ({ ...alert, isRead: true }))
    );
  };

  const deleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  // Filter alert list
  const filteredAlerts = alerts.filter(a => {
    if (filter === "UNREAD") return !a.isRead;
    if (filter === "CRITICAL") return a.severity === "CRITICAL";
    if (filter === "HIGH") return a.severity === "HIGH";
    return true;
  });

  const unreadCount = alerts.filter(a => !a.isRead).length;

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <PageHeader
          category="Workspace"
          title="Security Alert Center"
          subtitle="Real-time threat notification log, sandbox triggers, and infrastructure correlations."
          actions={
            unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
              >
                <Check size={14} />
                Mark All Read
              </button>
            )
          }
        />

        {/* Filters and Metric Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="bg-[#0c1222] border border-white/[0.06] p-4 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Unread Alerts</div>
              <div className="text-2xl font-bold text-slate-100 mt-1">{unreadCount}</div>
            </div>
            <Bell size={24} className="text-cyan-500 opacity-60" />
          </div>
          <div className="bg-[#0c1222] border border-white/[0.06] p-4 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Critical Unread</div>
              <div className="text-2xl font-bold text-red-400 mt-1">
                {alerts.filter(a => !a.isRead && a.severity === "CRITICAL").length}
              </div>
            </div>
            <AlertTriangle size={24} className="text-red-500 opacity-60" />
          </div>
          <div className="bg-[#0c1222] border border-white/[0.06] p-4 rounded-xl flex items-center justify-between col-span-1 lg:col-span-2">
            <div className="flex flex-wrap gap-1.5 w-full">
              {([
                { type: "ALL", label: "All Alerts" },
                { type: "UNREAD", label: `Unread (${unreadCount})` },
                { type: "CRITICAL", label: "Critical" },
                { type: "HIGH", label: "High" },
              ] as const).map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => setFilter(opt.type)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-all ${
                    filter === opt.type
                      ? "bg-cyan-500/[0.08] border-cyan-500/40 text-cyan-400"
                      : "bg-white/[0.02] border-white/[0.04] text-slate-400 hover:bg-white/[0.04]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alert Logs */}
        <div className="flex flex-col gap-3">
          {filteredAlerts.length === 0 ? (
            <div className="bg-[#0c1222] border border-white/[0.06] p-12 rounded-xl flex flex-col items-center justify-center text-center text-slate-500">
              <MailOpen size={36} className="text-slate-700 mb-3" />
              <h4 className="text-sm font-semibold text-slate-400">All clear!</h4>
              <p className="text-xs max-w-sm mt-1">
                No alerts matching the selected filter were found in the threat logs.
              </p>
            </div>
          ) : (
            filteredAlerts.map(alert => (
              <div
                key={alert.id}
                className={`bg-[#0c1222] border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start justify-between transition-all duration-200 ${
                  alert.isRead 
                    ? "border-white/[0.04] opacity-65 hover:opacity-100" 
                    : alert.severity === "CRITICAL"
                      ? "border-red-500/30 bg-red-500/[0.01] glow-red"
                      : "border-cyan-500/20 bg-cyan-500/[0.01]"
                }`}
              >
                <div className="flex gap-3 min-w-0">
                  <span className={`p-2 rounded-lg mt-0.5 border flex-shrink-0 ${
                    alert.isRead
                      ? "bg-white/[0.02] border-white/[0.04] text-slate-500"
                      : alert.severity === "CRITICAL"
                        ? "bg-red-500/10 border-red-500/20 text-red-400"
                        : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                  }`}>
                    {getSeverityIcon(alert.severity)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`text-xs font-bold ${alert.isRead ? "text-slate-300" : "text-white"}`}>
                        {alert.title}
                      </h4>
                      <SeverityBadge severity={alert.severity} size="sm" />
                      {!alert.isRead && (
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-3xl">
                      {alert.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500 font-mono">
                      <span>{new Date(alert.timestamp).toLocaleString()}</span>
                      <span>•</span>
                      <span>ID: {alert.id}</span>
                      {alert.affectedApks.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-slate-400 font-semibold">
                            Affected APKs: {alert.affectedApks.map(apkId => {
                              const record = apkRecords.find(r => r.id === apkId);
                              return record ? record.apkName : apkId;
                            }).join(", ")}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col gap-1.5 self-end sm:self-auto flex-shrink-0">
                  {!alert.isRead && (
                    <button
                      onClick={() => markAsRead(alert.id)}
                      className="p-1.5 rounded-lg border border-white/[0.08] hover:border-white/[0.15] bg-white/[0.03] text-slate-400 hover:text-white transition-all cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Check size={12} /> Mark Read
                    </button>
                  )}
                  <div className="flex gap-1">
                    {alert.affectedApks.length > 0 && (
                      <a
                        href={`/investigations/${alert.affectedApks[0]}`}
                        className="p-1.5 rounded-lg border border-cyan-500/20 hover:border-cyan-500/40 bg-cyan-500/[0.04] text-cyan-400 hover:text-cyan-300 transition-all text-xs flex items-center gap-1"
                      >
                        <Eye size={12} /> Inspect
                      </a>
                    )}
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="p-1.5 rounded-lg border border-white/[0.08] hover:border-red-500/20 hover:bg-red-500/5 text-slate-500 hover:text-red-400 transition-all cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
