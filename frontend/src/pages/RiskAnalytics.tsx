import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  Cell,
  Legend
} from "recharts";
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Map, 
  Key, 
  Bug,
  Activity
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import MetricCard from "../components/MetricCard";
import {
  riskScoreDistribution,
  severityTrendsData,
  threatCategories,
  campaignGrowthData,
  dangerousPermissionsChart,
  abusedApisChart,
  geographicData
} from "../data/chartData";

export default function RiskAnalytics() {
  const COLORS = ["#06b6d4", "#3b82f6", "#ef4444", "#a855f7", "#f59e0b", "#22c55e", "#ec4899", "#14b8a6"];

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <PageHeader
          category="Analytics"
          title="Risk & Threat Intelligence Analytics"
          subtitle="Executive threat metrics, risk score distributions, and detailed indicator analysis."
        />

        {/* Top summary metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Avg Threat Risk Score"
            value="72 / 100"
            icon={BarChart3}
            trend={{ value: "+8.3%", direction: "up", label: "vs last month" }}
          />
          <MetricCard
            label="Peak Threat Velocity"
            value="18 APKs/mo"
            icon={Activity}
            trend={{ value: "+28%", direction: "up", label: "vs Q1" }}
          />
          <MetricCard
            label="Dominant Threat Vector"
            value="SMS Stealer"
            icon={ShieldAlert}
          />
          <MetricCard
            label="Affected User Base Est."
            value="2.24 M"
            icon={TrendingUp}
            trend={{ value: "+14.6%", direction: "up", label: "exposure rate" }}
          />
        </div>

        {/* 2x2 Primary Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Severity Trends */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[350px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Threat Severity Trends (6 Months)
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">STACKED MULTI-SERIES</span>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={severityTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#1e293b" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="critical" name="Critical" stroke="#ef4444" fillOpacity={1} fill="url(#colorCritical)" stackId="1" />
                  <Area type="monotone" dataKey="high" name="High" stroke="#f97316" fillOpacity={1} fill="url(#colorHigh)" stackId="1" />
                  <Area type="monotone" dataKey="medium" name="Medium" stroke="#eab308" fillOpacity={0.05} fill="transparent" stackId="1" />
                  <Area type="monotone" dataKey="low" name="Low" stroke="#22c55e" fillOpacity={0.05} fill="transparent" stackId="1" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Risk Score Distribution */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[350px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Risk Score Distribution
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">HISTOGRAM (0-100)</span>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskScoreDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="range" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#1e293b" }}
                    cursor={{ fill: "rgba(255, 255, 255, 0.03)" }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                    {riskScoreDistribution.map((_entry, index) => {
                      // Color high risk bars darker red
                      let barColor = "#06b6d4";
                      if (index >= 8) barColor = "#ef4444";
                      else if (index >= 6) barColor = "#f97316";
                      return <Cell key={`cell-${index}`} fill={barColor} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Top Threat Categories */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[350px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Top Attack Vectors & Behaviours
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">PERCENTAGE ABUSE</span>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={threatCategories} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" fontSize={10} unit="%" />
                  <YAxis dataKey="category" type="category" stroke="#64748b" fontSize={10} width={120} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0c1222", borderColor: "#1e293b" }}
                    formatter={(value) => [`${Number(value)}%`, "Coverage"]}
                  />
                  <Bar dataKey="percentage" fill="#06b6d4" radius={[0, 4, 4, 0]} barSize={12}>
                    {threatCategories.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Campaign Growth */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[350px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Active Fraud Campaign Progression
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">CUMULATIVE STACKS</span>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={campaignGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#0c1222", borderColor: "#1e293b" }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="active" name="Active Campaigns" stroke="#ef4444" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="emerging" name="Emerging Threat Clusters" stroke="#f59e0b" strokeWidth={2} />
                  <Line type="monotone" dataKey="total" name="Total Tracked" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Detailed Analysis Sections */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Dangerous Permissions List */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Key size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Abused Android Permissions
              </h3>
            </div>
            <div className="space-y-3">
              {dangerousPermissionsChart.map((p) => (
                <div key={p.permission} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-300 font-medium truncate max-w-[200px]" title={p.permission}>
                      {p.permission}
                    </span>
                    <span className="text-slate-500 font-bold">{p.percentage}%</span>
                  </div>
                  <div className="w-full bg-[#090f1e] h-1.5 rounded-full overflow-hidden border border-white/[0.02]">
                    <div 
                      className={`h-full rounded-full ${
                        ["BIND_ACCESSIBILITY_SERVICE", "SYSTEM_ALERT_WINDOW", "READ_SMS"].includes(p.permission) 
                          ? "bg-red-500" 
                          : "bg-cyan-500"
                      }`}
                      style={{ width: `${p.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Abused APIs List */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Bug size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Top Suspicious API Calls
              </h3>
            </div>
            <div className="space-y-3">
              {abusedApisChart.map((api) => (
                <div key={api.api} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-300 font-medium truncate max-w-[200px]" title={api.api}>
                      {api.api}
                    </span>
                    <span className="text-slate-500 font-bold">{api.percentage}%</span>
                  </div>
                  <div className="w-full bg-[#090f1e] h-1.5 rounded-full overflow-hidden border border-white/[0.02]">
                    <div 
                      className="bg-cyan-500 h-full rounded-full" 
                      style={{ width: `${api.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Geographic Threat Origin */}
          <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Map size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                Geographic Endpoints Concentration
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] text-slate-500">
                    <th className="pb-2 font-semibold uppercase tracking-wider">Country/Region</th>
                    <th className="pb-2 text-right font-semibold uppercase tracking-wider">IP/Domain Count</th>
                    <th className="pb-2 text-right font-semibold uppercase tracking-wider">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-slate-300">
                  {geographicData.map((g, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.01]">
                      <td className="py-2.5 font-medium">{g.country}</td>
                      <td className="py-2.5 text-right font-semibold">{g.threatCount}</td>
                      <td className="py-2.5 text-right">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          g.type === "Target" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"
                        }`}>
                          {g.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
