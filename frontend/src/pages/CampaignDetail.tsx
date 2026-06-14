import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Shield, Globe, Lock, Target } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import SeverityBadge from "../components/SeverityBadge";
import StatusBadge from "../components/StatusBadge";
import { campaigns, apkRecords } from "../data/mockData";
import { formatNumber } from "../lib/utils";

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find((c) => c.id === id);

  if (!campaign) {
    return (
      <AnimatedPage>
        <div className="text-center py-20 text-slate-500">Campaign not found</div>
      </AnimatedPage>
    );
  }

  const associatedApks = apkRecords.filter((a) => a.campaign === campaign.name);

  return (
    <AnimatedPage>
      <button
        onClick={() => navigate("/campaigns")}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-4"
      >
        <ArrowLeft size={14} />
        Back to Campaigns
      </button>

      {/* Header */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold text-white">{campaign.name}</h1>
              <StatusBadge status={campaign.status} />
              <SeverityBadge severity={campaign.severity} />
            </div>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">{campaign.description}</p>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-slate-500 mb-1">Detected</div>
            <div className="text-sm text-slate-300">{campaign.detectedDate}</div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="bg-white/[0.03] rounded-lg p-3">
            <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-500 mb-1">APKs</div>
            <div className="text-lg font-bold text-white">{campaign.apkCount}</div>
          </div>
          <div className="bg-white/[0.03] rounded-lg p-3">
            <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-500 mb-1">Infrastructure</div>
            <div className="text-lg font-bold text-white">{campaign.infrastructure}</div>
          </div>
          <div className="bg-white/[0.03] rounded-lg p-3">
            <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-500 mb-1">Customer Exposure</div>
            <div className="text-lg font-bold text-white">{formatNumber(campaign.customerExposure)}</div>
          </div>
          <div className="bg-white/[0.03] rounded-lg p-3">
            <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-500 mb-1">Target Banks</div>
            <div className="text-lg font-bold text-white">{campaign.targetBanks.length}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Associated APKs */}
        <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Shield size={14} className="text-cyan-400" />
              Associated APKs
            </div>
          </div>
          <div className="divide-y divide-white/[0.03]">
            {associatedApks.map((apk) => (
              <div key={apk.id} className="px-5 py-3 hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => navigate(`/investigations/${apk.id}`)}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">{apk.apkName}</div>
                    <div className="text-[11px] text-slate-500">{apk.packageName}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${apk.riskScore >= 80 ? "text-red-400" : apk.riskScore >= 60 ? "text-orange-400" : "text-yellow-400"}`}>
                      {apk.riskScore}
                    </span>
                    <SeverityBadge severity={apk.severity} size="sm" />
                  </div>
                </div>
              </div>
            ))}
            {associatedApks.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-500">No associated APKs found in current dataset</div>
            )}
          </div>
        </div>

        {/* Shared Infrastructure */}
        <div className="space-y-4">
          <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Globe size={14} className="text-orange-400" />
                Shared Domains
              </div>
            </div>
            <div className="p-4 space-y-1.5">
              {campaign.sharedDomains.map((d) => (
                <div key={d} className="text-sm text-cyan-400 font-mono">{d}</div>
              ))}
            </div>
          </div>

          <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Lock size={14} className="text-purple-400" />
                Shared Certificates
              </div>
            </div>
            <div className="p-4 space-y-1.5">
              {campaign.sharedCertificates.map((c) => (
                <div key={c} className="text-sm text-slate-300 font-mono">{c}</div>
              ))}
            </div>
          </div>

          <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Target size={14} className="text-red-400" />
                Attack Patterns
              </div>
            </div>
            <div className="p-4 flex flex-wrap gap-2">
              {campaign.attackPatterns.map((p) => (
                <span key={p} className="text-xs px-2.5 py-1 bg-red-500/10 text-red-400 rounded-full border border-red-500/20">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
