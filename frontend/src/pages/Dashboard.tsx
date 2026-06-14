import {
  Shield,
  AlertTriangle,
  Target,
  Bug,
  Globe,
  TrendingUp,
  Crosshair,
  Plus,
  ChevronRight,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import AnimatedPage from "../components/AnimatedPage";
import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";
import SeverityBadge from "../components/SeverityBadge";
import { apkRecords, threatAlerts } from "../data/mockData";
import { analysisTrendData, severityDistribution } from "../data/chartData";

export default function Dashboard() {
  return (
    <AnimatedPage>
      <PageHeader
        category="SOC · Executive Overview"
        title="Banking APK Threat Operations"
        subtitle="Real-time AI-driven intelligence across analyzed Android samples, fraud campaigns, and threat infrastructure."
        actions={
          <>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm font-medium text-slate-300 hover:bg-white/[0.08] transition-colors">
              <Crosshair size={14} />
              Hunt
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-cyan-500 rounded-lg text-sm font-medium text-white hover:bg-cyan-400 transition-colors">
              <Plus size={14} />
              New Investigation
            </button>
          </>
        }
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <MetricCard
          label="Total APKs Analyzed"
          value={42}
          icon={Shield}
          trend={{ value: "+12%", direction: "up", label: "vs last 30d" }}
        />
        <MetricCard
          label="Critical Threats"
          value={7}
          icon={AlertTriangle}
          trend={{ value: "+9%", direction: "up", label: "this week" }}
          accentColor="red"
        />
        <MetricCard
          label="Active Campaigns"
          value={5}
          icon={Target}
          trend={{ value: "+3%", direction: "up", label: "new" }}
        />
        <MetricCard
          label="Malware Families"
          value={12}
          icon={Bug}
          trend={{ value: "0%", direction: "neutral", label: "tracked" }}
        />
        <MetricCard
          label="Threat Infrastructure"
          value={326}
          icon={Globe}
          trend={{ value: "+7%", direction: "up", label: "endpoints" }}
        />
        <MetricCard
          label="High-Risk · 7d"
          value={1}
          icon={TrendingUp}
          trend={{ value: "+8.3%", direction: "up", label: "trend" }}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-8">
        {/* Analysis Trend */}
        <div className="lg:col-span-3 bg-[#0d1425] border border-white/[0.06] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-orange-400 mb-0.5">
                Analysis Trend
              </div>
              <div className="text-sm font-medium text-white">
                APK Submissions vs. Avg Risk Score (30d)
              </div>
            </div>
            <TrendingUp size={16} className="text-slate-600" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analysisTrendData}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#475569", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fill: "#475569", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#e2e8f0",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="avgRisk"
                  stroke="#ef4444"
                  fill="url(#riskGradient)"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="lg:col-span-2 bg-[#0d1425] border border-white/[0.06] rounded-xl p-5">
          <div className="mb-4">
            <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-purple-400 mb-0.5">
              Threat Severity
            </div>
            <div className="text-sm font-medium text-white">
              Distribution across analyzed APKs
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#e2e8f0",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-4 mt-2">
            {severityDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[11px] text-slate-400">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Threat Feed + Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Threat Feed Table */}
        <div className="lg:col-span-2 bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-cyan-400 mb-0.5">
              Recent Threat Feed
            </div>
            <div className="text-sm font-medium text-white">
              Latest analyzed APK samples
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.04]">
                  <th className="text-left px-5 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    APK Name
                  </th>
                  <th className="text-left px-3 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    Risk
                  </th>
                  <th className="text-left px-3 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    Severity
                  </th>
                  <th className="text-left px-3 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    Family
                  </th>
                  <th className="text-left px-3 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    Status
                  </th>
                  <th className="text-right px-5 py-3 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {apkRecords.slice(0, 6).map((apk) => (
                  <tr
                    key={apk.id}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3">
                      <div className="text-sm font-medium text-white">
                        {apk.apkName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {apk.packageName}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`text-sm font-bold ${
                          apk.riskScore >= 80
                            ? "text-red-400"
                            : apk.riskScore >= 60
                            ? "text-orange-400"
                            : apk.riskScore >= 40
                            ? "text-yellow-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {apk.riskScore}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <SeverityBadge severity={apk.severity} size="sm" />
                    </td>
                    <td className="px-3 py-3 text-sm text-slate-400">
                      {apk.malwareFamily || "—"}
                    </td>
                    <td className="px-3 py-3 text-sm text-slate-400">
                      {apk.status}
                    </td>
                    <td className="px-5 py-3 text-sm text-slate-500 text-right">
                      {apk.uploadDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06]">
            <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-red-400 mb-0.5">
              Critical Alerts
            </div>
            <div className="text-sm font-medium text-white">
              Active security notifications
            </div>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {threatAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className="px-5 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                      alert.severity === "CRITICAL"
                        ? "bg-red-400"
                        : alert.severity === "HIGH"
                        ? "bg-orange-400"
                        : alert.severity === "MEDIUM"
                        ? "bg-yellow-400"
                        : "bg-emerald-400"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium text-white leading-tight mb-1">
                      {alert.title}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Clock size={10} />
                      {new Date(alert.timestamp).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    className="text-slate-600 flex-shrink-0 mt-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
