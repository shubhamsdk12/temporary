import { useState } from "react";
import { 
  FileText, 
  Download, 
  Share2, 
  Search, 
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import { reports } from "../data/mockData";
import type { Report } from "../data/mockData";
import SeverityBadge from "../components/SeverityBadge";

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [reportList, setReportList] = useState<Report[]>(reports);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Completed":
        return <CheckCircle2 size={14} className="text-emerald-400" />;
      case "In Progress":
        return <Clock size={14} className="text-cyan-400 animate-spin" />;
      case "Failed":
        return <AlertTriangle size={14} className="text-red-400" />;
      default:
        return null;
    }
  };

  const getSeverity = (score: number): "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" => {
    if (score >= 90) return "CRITICAL";
    if (score >= 70) return "HIGH";
    if (score >= 50) return "MEDIUM";
    return "LOW";
  };

  // Filter reports
  const filteredReports = reportList.filter((r) => {
    const matchesSearch = 
      r.reportName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.apkName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.analyst.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleGenerateReport = () => {
    // Mock generate report
    const newReport: Report = {
      id: `rpt_${Math.floor(100 + Math.random() * 900)}`,
      reportName: "SBI Secure v1.4 — Static & Dynamic Investigation",
      apkName: "SBI Secure v1.4.apk",
      riskScore: 48,
      generatedDate: new Date().toLocaleDateString(),
      analyst: "A. Kapoor",
      status: "In Progress",
      format: "PDF"
    };

    setReportList([newReport, ...reportList]);

    // Simulate completion
    setTimeout(() => {
      setReportList((prev) =>
        prev.map((r) =>
          r.id === newReport.id ? { ...r, status: "Completed" } : r
        )
      );
    }, 3000);
  };

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <PageHeader
          category="Intelligence Workspace"
          title="Security & Threat Reports"
          subtitle="Generate, view, and export detailed forensic analysis reports for APK threats."
          actions={
            <button
              onClick={handleGenerateReport}
              className="flex items-center gap-2 px-3 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition-colors"
            >
              <Plus size={14} />
              Generate Threat Report
            </button>
          }
        />

        {/* Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-[#0c1222] border border-white/[0.06] rounded-xl">
          <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-1.5 w-full sm:w-80">
            <Search size={14} className="text-slate-500" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-slate-300 placeholder:text-slate-600 outline-none flex-1"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs text-slate-500 font-semibold uppercase">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-slate-300 outline-none cursor-pointer hover:border-white/[0.15] transition-colors"
            >
              <option value="ALL">All Reports</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Reports Grid/List */}
        <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-slate-500 bg-[#090f1e]/40">
                  <th className="p-4 font-semibold uppercase tracking-wider">Report Details</th>
                  <th className="p-4 font-semibold uppercase tracking-wider">Associated APK</th>
                  <th className="p-4 font-semibold uppercase tracking-wider">Risk Score</th>
                  <th className="p-4 font-semibold uppercase tracking-wider">Status</th>
                  <th className="p-4 font-semibold uppercase tracking-wider">Generated Date</th>
                  <th className="p-4 font-semibold uppercase tracking-wider">Analyst</th>
                  <th className="p-4 text-right font-semibold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-slate-300">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-white/[0.01] transition-all">
                    <td className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="p-1.5 bg-white/[0.04] rounded border border-white/[0.08] mt-0.5">
                          <FileText size={16} className="text-cyan-400" />
                        </span>
                        <div>
                          <div className="font-semibold text-slate-200">{report.reportName}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{report.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-slate-400">{report.apkName}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono font-bold text-xs ${
                          report.riskScore >= 80 ? "text-red-400" : report.riskScore >= 50 ? "text-orange-400" : "text-emerald-400"
                        }`}>
                          {report.riskScore}
                        </span>
                        <SeverityBadge severity={getSeverity(report.riskScore)} size="sm" />
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 font-medium">
                        {getStatusIcon(report.status)}
                        <span>{report.status}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">{report.generatedDate}</td>
                    <td className="p-4 font-medium">{report.analyst}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          disabled={report.status !== "Completed"}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            report.status === "Completed"
                              ? "bg-white/[0.04] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.08]"
                              : "border-transparent text-slate-600 cursor-not-allowed"
                          }`}
                          title={`Download ${report.format}`}
                        >
                          <Download size={13} />
                        </button>
                        <button
                          disabled={report.status !== "Completed"}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            report.status === "Completed"
                              ? "bg-white/[0.04] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.08]"
                              : "border-transparent text-slate-600 cursor-not-allowed"
                          }`}
                          title="Share"
                        >
                          <Share2 size={13} />
                        </button>
                        <button
                          disabled={report.status !== "Completed"}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            report.status === "Completed"
                              ? "bg-cyan-500/[0.06] border-cyan-500/20 text-cyan-400 hover:text-white hover:bg-cyan-500/20"
                              : "border-transparent text-slate-600 cursor-not-allowed"
                          }`}
                          title="View"
                        >
                          <ExternalLink size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
