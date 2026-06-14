import { 
  Shield, 
  Clock, 
  Activity, 
  Mail, 
  MapPin, 
  Calendar,
  Lock
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";

export default function UserProfile() {
  const recentActivities = [
    { action: "Generated full report", details: "SBI Secure v1.4 forensic report", date: "Today, 15:42" },
    { action: "Resolved alert #alert_004", details: "Marked SilkRoute C2 reuse alert as handled", date: "Today, 11:20" },
    { action: "Opened investigations detail", details: "Analyzed com.icici.mobile.v2 dependencies", date: "Yesterday, 18:04" },
    { action: "API endpoint changed", details: "Updated backend target endpoint address", date: "Yesterday, 10:15" },
    { action: "AI Chat session initiated", details: "Polled risk factors on TeaBot variants", date: "6/11/2026" },
    { action: "Downloaded PDF Report", details: "Exported ICICI KYC v3.1 forensic summary", date: "6/10/2026" },
  ];

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <PageHeader
          category="Workspace"
          title="Incident Responder Profile"
          subtitle="View active analyst assignments, credential status, and audit logs."
        />

        <div className="flex flex-col lg:flex-row gap-6">
          {/* User Details card */}
          <div className="w-full lg:w-[340px] flex flex-col gap-6">
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-6 flex flex-col items-center text-center relative overflow-hidden">
              {/* Background gradient embellishment */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-500 to-blue-600" />
              
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-lg border border-cyan-500/20 mt-3 mb-4">
                AK
              </div>

              <h3 className="text-base font-bold text-slate-100">Aditya Kapoor</h3>
              <p className="text-xs text-cyan-400 font-semibold tracking-wide uppercase mt-0.5">Lead Security Analyst</p>
              
              <div className="px-2.5 py-1 rounded bg-white/[0.03] border border-white/[0.08] text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-3">
                TIER-1 SOC OPERATIONS
              </div>

              <div className="w-full border-t border-white/[0.06] mt-6 pt-5 space-y-3.5 text-left text-xs text-slate-400">
                <div className="flex items-center gap-2.5">
                  <Mail size={14} className="text-slate-500 flex-shrink-0" />
                  <span className="truncate">a.kapoor@aegis.local</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin size={14} className="text-slate-500 flex-shrink-0" />
                  <span>Delhi, IN (HQ-SOC)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar size={14} className="text-slate-500 flex-shrink-0" />
                  <span>Active since Sept 2024</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Shield size={14} className="text-slate-500 flex-shrink-0" />
                  <span className="text-emerald-400 font-semibold">Authorized Incident Responder</span>
                </div>
              </div>
            </div>

            {/* Session stats */}
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                <Lock size={15} className="text-cyan-400" />
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Security & Access
                </h4>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Authentication</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    MFA Enabled
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Session Expires In</span>
                  <span className="text-slate-300 font-mono">04:32:15</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Access Rank</span>
                  <span className="text-slate-300 uppercase font-semibold">Tier-1 Write / Exfil-Auth</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Authorized Device</span>
                  <span className="text-slate-300 truncate max-w-[150px]" title="AEGIS-WS-DEL-004">AEGIS-WS-DEL-004</span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Log timeline */}
          <div className="flex-1 bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col">
            <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3 mb-5">
              <Activity size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Analyst Audit Trail
              </h3>
            </div>
            
            <div className="relative border-l border-white/[0.08] ml-3.5 pl-5 space-y-6">
              {recentActivities.map((act, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline dot */}
                  <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#0c1222] border-2 border-cyan-400 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  </span>
                  
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="text-xs font-bold text-slate-200">{act.action}</h4>
                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock size={10} /> {act.date}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal">
                      {act.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
