import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Shield, Key, Globe, Server, Lock, Code,
  Eye, MessageSquare, Network, FileText, Activity, AlertTriangle,
  Smartphone, ChevronDown, ChevronRight
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import SeverityBadge from "../components/SeverityBadge";
import {
  apkRecords, staticAnalysisData, dynamicAnalysisEvents,
  attackChainSteps, mockAiAnalysis, type AttackChainStep
} from "../data/mockData";

export default function ApkDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const apk = apkRecords.find((a) => a.id === id);
  if (!apk) {
    return (
      <AnimatedPage>
        <div className="text-center py-20 text-slate-500">APK not found</div>
      </AnimatedPage>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: Shield },
    { id: "static", label: "Static Analysis", icon: Code },
    { id: "dynamic", label: "Dynamic Analysis", icon: Activity },
    { id: "ai", label: "AI Analysis", icon: MessageSquare },
    { id: "attack-chain", label: "Attack Chain", icon: Network },
    { id: "related", label: "Related APKs", icon: Globe },
    { id: "report", label: "Report", icon: FileText },
  ];

  return (
    <AnimatedPage>
      {/* Back Button */}
      <button
        onClick={() => navigate("/investigations")}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-4"
      >
        <ArrowLeft size={14} />
        Back to Investigations
      </button>

      {/* Header */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-5">
            {/* Risk Score Circle */}
            <div
              className={`w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold border-2 ${
                apk.riskScore >= 80
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : apk.riskScore >= 60
                  ? "border-orange-500/30 bg-orange-500/10 text-orange-400"
                  : apk.riskScore >= 40
                  ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {apk.riskScore}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white mb-1">{apk.apkName}</h1>
              <div className="text-sm text-slate-400 font-mono mb-2">{apk.packageName}</div>
              <div className="flex items-center gap-3">
                <SeverityBadge severity={apk.severity} />
                <span className="text-xs text-slate-500">SHA256: {apk.sha256.slice(0, 24)}...</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-slate-500 mb-1">Uploaded</div>
            <div className="text-sm text-slate-300">{apk.uploadDate}</div>
            <div className="text-[11px] text-slate-500 mt-2 mb-1">Status</div>
            <div className="text-sm text-cyan-400">{apk.status}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto border-b border-white/[0.06] pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${
              activeTab === tab.id
                ? "text-cyan-400 border-cyan-400"
                : "text-slate-500 border-transparent hover:text-slate-300"
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && <OverviewTab apk={apk} />}
      {activeTab === "static" && <StaticAnalysisTab />}
      {activeTab === "dynamic" && <DynamicAnalysisTab />}
      {activeTab === "ai" && <AiAnalysisTab />}
      {activeTab === "attack-chain" && <AttackChainTab />}
      {activeTab === "related" && <RelatedApksTab currentApk={apk} />}
      {activeTab === "report" && <ReportTab apk={apk} />}
    </AnimatedPage>
  );
}

// ---- Overview Tab ----
function OverviewTab({ apk }: { apk: typeof apkRecords[0] }) {
  const indicators = [
    { label: "Permissions", value: apk.permissions.length, icon: Key },
    { label: "Suspicious APIs", value: apk.suspiciousApis, icon: Code },
    { label: "Domains", value: apk.domains.length, icon: Globe },
    { label: "IP Addresses", value: apk.ips.length, icon: Server },
    { label: "Certificates", value: apk.certificates.length, icon: Lock },
    { label: "Obfuscation Score", value: `${apk.obfuscationScore}%`, icon: Eye },
    { label: "Accessibility Abuse", value: apk.accessibilityAbuse ? "Detected" : "None", icon: Smartphone, alert: apk.accessibilityAbuse },
    { label: "OTP Theft", value: apk.otpTheft ? "Detected" : "None", icon: MessageSquare, alert: apk.otpTheft },
    { label: "Credential Harvesting", value: apk.credentialHarvesting ? "Detected" : "None", icon: AlertTriangle, alert: apk.credentialHarvesting },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {indicators.map((ind) => (
        <div
          key={ind.label}
          className={`bg-[#0d1425] border rounded-xl p-4 transition-colors ${
            ind.alert ? "border-red-500/20 hover:border-red-500/30" : "border-white/[0.06] hover:border-white/[0.10]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-500">
              {ind.label}
            </span>
            <ind.icon size={14} className={ind.alert ? "text-red-400" : "text-slate-600"} />
          </div>
          <div className={`text-xl font-bold ${ind.alert ? "text-red-400" : "text-white"}`}>
            {ind.value}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Static Analysis Tab ----
function StaticAnalysisTab() {
  return (
    <div className="space-y-6">
      {/* Dangerous Permissions */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.06]">
          <div className="text-sm font-semibold text-white">Dangerous Permissions</div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.04]">
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Permission</th>
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Risk</th>
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Description</th>
            </tr>
          </thead>
          <tbody>
            {staticAnalysisData.dangerousPermissions.map((p) => (
              <tr key={p.permission} className="border-b border-white/[0.03]">
                <td className="px-5 py-2.5 text-sm font-mono text-cyan-400">{p.permission}</td>
                <td className="px-5 py-2.5"><SeverityBadge severity={p.risk} size="sm" /></td>
                <td className="px-5 py-2.5 text-sm text-slate-400">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Components Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ComponentList title="Activities" items={staticAnalysisData.activities} />
        <ComponentList title="Services" items={staticAnalysisData.services} />
        <ComponentList title="Receivers" items={staticAnalysisData.receivers} />
        <ComponentList title="Extracted URLs" items={staticAnalysisData.extractedUrls} isUrl />
      </div>

      {/* Code Indicators */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.06]">
          <div className="text-sm font-semibold text-white">Code Indicators</div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.04]">
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Indicator</th>
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Count</th>
              <th className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">Risk</th>
            </tr>
          </thead>
          <tbody>
            {staticAnalysisData.codeIndicators.map((ci) => (
              <tr key={ci.indicator} className="border-b border-white/[0.03]">
                <td className="px-5 py-2.5 text-sm text-slate-300">{ci.indicator}</td>
                <td className="px-5 py-2.5 text-sm text-slate-400">{ci.count}</td>
                <td className="px-5 py-2.5"><SeverityBadge severity={ci.risk} size="sm" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ComponentList({ title, items, isUrl }: { title: string; items: string[]; isUrl?: boolean }) {
  return (
    <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-white/[0.06]">
        <div className="text-sm font-semibold text-white">{title}</div>
      </div>
      <div className="p-4 space-y-1.5">
        {items.map((item) => (
          <div key={item} className={`text-sm ${isUrl ? "text-cyan-400" : "text-slate-400"} font-mono truncate`}>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Dynamic Analysis Tab ----
function DynamicAnalysisTab() {
  return (
    <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <div className="text-sm font-semibold text-white">Runtime Event Timeline</div>
        <div className="text-xs text-slate-500 mt-0.5">Chronological analysis of APK runtime behavior</div>
      </div>
      <div className="relative">
        {dynamicAnalysisEvents.map((event, i) => (
          <div key={i} className="flex items-start gap-4 px-5 py-3 border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
            {/* Timeline dot */}
            <div className="flex flex-col items-center pt-1">
              <div className={`w-2.5 h-2.5 rounded-full ${
                event.severity === "CRITICAL" ? "bg-red-400" :
                event.severity === "HIGH" ? "bg-orange-400" :
                event.severity === "MEDIUM" ? "bg-yellow-400" : "bg-slate-500"
              }`} />
              {i < dynamicAnalysisEvents.length - 1 && (
                <div className="w-px flex-1 bg-white/[0.06] mt-1" />
              )}
            </div>
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-mono text-slate-500">{event.timestamp}</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-white/[0.04] text-slate-400">
                  {event.category}
                </span>
                <SeverityBadge severity={event.severity} size="sm" />
              </div>
              <div className="text-sm font-medium text-white mb-0.5">{event.action}</div>
              <div className="text-sm text-slate-400">{event.details}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- AI Analysis Tab ----
function AiAnalysisTab() {
  const sections = [
    { title: "Executive Summary", content: mockAiAnalysis.executiveSummary },
    { title: "Technical Threat Assessment", content: mockAiAnalysis.threatAssessment },
    { title: "Banking Fraud Impact Assessment", content: mockAiAnalysis.fraudAssessment },
    { title: "Attack Objectives", content: mockAiAnalysis.attackObjectives },
  ];

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <AiSection key={section.title} title={section.title} content={section.content} />
      ))}
    </div>
  );
}

function AiSection({ title, content }: { title: string; content: string }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-cyan-400" />
          <span className="text-sm font-semibold text-white">{title}</span>
        </div>
        {expanded ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
      </button>
      {expanded && (
        <div className="px-6 pb-5 border-t border-white/[0.04]">
          <div className="pt-4 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {content.split(/(\*\*.*?\*\*)/).map((part, i) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>
              ) : part.startsWith("## ") ? (
                <h3 key={i} className="text-base font-semibold text-white mt-4 mb-2">{part.slice(3)}</h3>
              ) : part.startsWith("### ") ? (
                <h4 key={i} className="text-sm font-semibold text-slate-200 mt-3 mb-1">{part.slice(4)}</h4>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Attack Chain Tab ----
function AttackChainTab() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="relative">
        {attackChainSteps.map((step, i) => (
          <AttackChainStepCard key={step.id} step={step} isLast={i === attackChainSteps.length - 1} />
        ))}
      </div>
    </div>
  );
}

function AttackChainStepCard({ step, isLast }: { step: AttackChainStep; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="relative pl-8 mb-0">
      {/* Connector Line */}
      {!isLast && (
        <div className="absolute left-[14px] top-10 w-px h-[calc(100%-10px)] bg-gradient-to-b from-cyan-500/40 to-cyan-500/10" />
      )}
      {/* Step Dot */}
      <div className={`absolute left-[7px] top-4 w-4 h-4 rounded-full border-2 ${
        step.severity === "CRITICAL" ? "border-red-400 bg-red-400/20" :
        step.severity === "HIGH" ? "border-orange-400 bg-orange-400/20" :
        "border-cyan-400 bg-cyan-400/20"
      }`} />
      {/* Card */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl p-5 mb-4 hover:border-white/[0.10] transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-slate-500">Step {step.id}</span>
              <SeverityBadge severity={step.severity} size="sm" />
            </div>
            <h3 className="text-base font-semibold text-white mb-1">{step.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
          </div>
          <button onClick={() => setExpanded(!expanded)} className="text-slate-500 hover:text-slate-300 transition-colors">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>
        {expanded && (
          <div className="mt-4 pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500 mb-2">Techniques</div>
              <div className="flex flex-wrap gap-1.5">
                {step.techniques.map((t) => (
                  <span key={t} className="text-xs px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-full">{t}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500 mb-2">Evidence</div>
              <ul className="space-y-1">
                {step.evidence.map((e) => (
                  <li key={e} className="text-xs text-slate-400 flex items-start gap-1.5">
                    <span className="text-cyan-400 mt-0.5">•</span> {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Related APKs Tab ----
function RelatedApksTab({ currentApk }: { currentApk: typeof apkRecords[0] }) {
  const related = apkRecords
    .filter((a) => a.id !== currentApk.id)
    .map((apk) => {
      const sharedDomains = apk.domains.filter((d) => currentApk.domains.includes(d)).length;
      const sharedIps = apk.ips.filter((ip) => currentApk.ips.includes(ip)).length;
      const sharedPerms = apk.permissions.filter((p) => currentApk.permissions.includes(p)).length;
      const sameCampaign = apk.campaign && apk.campaign === currentApk.campaign;
      const sameFamily = apk.malwareFamily && apk.malwareFamily === currentApk.malwareFamily;
      const similarity = Math.min(100, (sharedDomains * 15) + (sharedIps * 10) + (sharedPerms * 3) + (sameCampaign ? 20 : 0) + (sameFamily ? 15 : 0));
      return { ...apk, similarity, sharedDomains, sharedIps, sharedPerms, sameCampaign, sameFamily };
    })
    .filter((a) => a.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity);

  return (
    <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <div className="text-sm font-semibold text-white">Related APK Samples</div>
        <div className="text-xs text-slate-500 mt-0.5">Based on shared infrastructure, certificates, permissions, and campaign attribution</div>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/[0.04]">
            {["APK Name", "Similarity", "Shared Domains", "Shared IPs", "Shared Permissions", "Same Campaign", "Same Family"].map((h) => (
              <th key={h} className="text-left px-5 py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {related.map((apk) => (
            <tr key={apk.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer">
              <td className="px-5 py-2.5 text-sm font-medium text-white">{apk.apkName}</td>
              <td className="px-5 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full rounded-full bg-cyan-400" style={{ width: `${apk.similarity}%` }} />
                  </div>
                  <span className="text-xs text-cyan-400 font-medium">{apk.similarity}%</span>
                </div>
              </td>
              <td className="px-5 py-2.5 text-sm text-slate-400">{apk.sharedDomains}</td>
              <td className="px-5 py-2.5 text-sm text-slate-400">{apk.sharedIps}</td>
              <td className="px-5 py-2.5 text-sm text-slate-400">{apk.sharedPerms}</td>
              <td className="px-5 py-2.5 text-sm">{apk.sameCampaign ? <span className="text-emerald-400">✓</span> : <span className="text-slate-600">—</span>}</td>
              <td className="px-5 py-2.5 text-sm">{apk.sameFamily ? <span className="text-emerald-400">✓</span> : <span className="text-slate-600">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Report Tab ----
function ReportTab({ apk }: { apk: typeof apkRecords[0] }) {
  return (
    <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl p-6 text-center">
      <FileText size={40} className="text-slate-600 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-white mb-2">Investigation Report</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
        Generate a comprehensive investigation report for {apk.apkName} including all analysis findings, AI assessments, and recommendations.
      </p>
      <div className="flex items-center justify-center gap-3">
        <button className="px-4 py-2 bg-cyan-500 text-white rounded-lg text-sm font-medium hover:bg-cyan-400 transition-colors">
          Generate Full Report
        </button>
        <button className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-slate-300 rounded-lg text-sm font-medium hover:bg-white/[0.08] transition-colors">
          Download PDF
        </button>
        <button className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] text-slate-300 rounded-lg text-sm font-medium hover:bg-white/[0.08] transition-colors">
          Export JSON
        </button>
      </div>
    </div>
  );
}
