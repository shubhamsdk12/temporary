import { useNavigate } from "react-router-dom";
import { Target, TrendingUp, Eye, AlertTriangle, ChevronRight } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import MetricCard from "../components/MetricCard";
import SeverityBadge from "../components/SeverityBadge";
import StatusBadge from "../components/StatusBadge";
import { campaigns } from "../data/mockData";
import { formatNumber } from "../lib/utils";

export default function CampaignDetection() {
  const navigate = useNavigate();

  const activeCampaigns = campaigns.filter((c) => c.status === "ACTIVE").length;
  const emergingCampaigns = campaigns.filter((c) => c.status === "EMERGING").length;
  const resolvedCampaigns = campaigns.filter((c) => c.status === "RESOLVED").length;
  const highImpact = campaigns.filter((c) => c.severity === "CRITICAL" || c.severity === "HIGH").length;

  return (
    <AnimatedPage>
      <PageHeader
        category="Campaign Detection"
        title="Active Fraud Campaign Monitoring"
        subtitle="Correlated APK clusters operating against banking customers. Each campaign tracks shared infrastructure, signing certificates and behavioural tactics."
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <MetricCard
          label="Active"
          value={activeCampaigns}
          icon={Target}
          trend={{ value: "+2%", direction: "up", label: "" }}
        />
        <MetricCard
          label="Emerging"
          value={emergingCampaigns}
          icon={TrendingUp}
          trend={{ value: "+1%", direction: "up", label: "" }}
        />
        <MetricCard
          label="Resolved"
          value={resolvedCampaigns}
          icon={Eye}
          trend={{ value: "0%", direction: "neutral", label: "" }}
        />
        <MetricCard
          label="High Impact"
          value={highImpact}
          icon={AlertTriangle}
        />
      </div>

      {/* Campaign Table */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {["Campaign", "Status", "Severity", "APKs", "Target Banks", "Infrastructure", "Customer Exposure", "Detected", "Action"].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr
                  key={campaign.id}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => navigate(`/campaigns/${campaign.id}`)}
                >
                  <td className="px-5 py-3.5">
                    <div className="text-sm font-medium text-white">{campaign.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{campaign.id}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={campaign.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <SeverityBadge severity={campaign.severity} />
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-300">{campaign.apkCount}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-400 max-w-[180px] truncate">
                    {campaign.targetBanks.join(", ")}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-400">{campaign.infrastructure}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-300">{formatNumber(campaign.customerExposure)}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-500">{campaign.detectedDate}</td>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                      Inspect <ChevronRight size={14} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AnimatedPage>
  );
}
