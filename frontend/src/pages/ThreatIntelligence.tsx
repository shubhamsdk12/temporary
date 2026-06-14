import { Globe, Server, Lock, Target, Network as NetworkIcon, Bug } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import MetricCard from "../components/MetricCard";
import { domainIndicators, ipIndicators } from "../data/mockData";

export default function ThreatIntelligence() {
  return (
    <AnimatedPage>
      <PageHeader
        category="Threat Intelligence"
        title="Infrastructure & Indicator Analytics"
        subtitle="Reused domains, certificates, and behavioural indicators across the Aegis APK corpus."
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <MetricCard
          label="Unique Domains"
          value={139}
          icon={Globe}
          trend={{ value: "+6%", direction: "up", label: "this week" }}
        />
        <MetricCard
          label="Malicious IPs"
          value={123}
          icon={Server}
          trend={{ value: "+4%", direction: "up", label: "" }}
        />
        <MetricCard
          label="Certificates"
          value={64}
          icon={Lock}
          trend={{ value: "+2%", direction: "up", label: "" }}
        />
        <MetricCard
          label="Campaigns"
          value={8}
          icon={Target}
          trend={{ value: "+1%", direction: "up", label: "" }}
        />
        <MetricCard
          label="Threat Clusters"
          value={12}
          icon={NetworkIcon}
        />
        <MetricCard
          label="Families"
          value={12}
          icon={Bug}
        />
      </div>

      {/* Two Column Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Malicious Domains */}
        <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-500 mb-0.5">
              Top Malicious Domains
            </div>
          </div>
          <div className="divide-y divide-white/[0.03]">
            {domainIndicators.map((d) => (
              <div
                key={d.domain}
                className="flex items-center justify-between px-5 py-2.5 hover:bg-white/[0.02] transition-colors"
              >
                <span className="text-sm text-slate-300 font-mono">
                  {d.domain}
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-400"
                      style={{ width: `${(d.count / 4) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-4 text-right">
                    {d.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Malicious IPs */}
        <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-500 mb-0.5">
              Top Malicious IPs
            </div>
          </div>
          <div className="divide-y divide-white/[0.03]">
            {ipIndicators.map((ip) => (
              <div
                key={ip.ip}
                className="flex items-center justify-between px-5 py-2.5 hover:bg-white/[0.02] transition-colors"
              >
                <div>
                  <span className="text-sm text-slate-300 font-mono">
                    {ip.ip}
                  </span>
                  <span className="text-xs text-slate-600 ml-2">
                    {ip.location}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-400"
                      style={{ width: `${(ip.count / 3) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 w-4 text-right">
                    {ip.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
