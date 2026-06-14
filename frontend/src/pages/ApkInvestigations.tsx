import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Download, ChevronRight, RotateCcw } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import SeverityBadge from "../components/SeverityBadge";
import { apkRecords } from "../data/mockData";
import { truncateHash } from "../lib/utils";

export default function ApkInvestigations() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [familyFilter, setFamilyFilter] = useState("All");
  const [bankFilter, setBankFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const families = [...new Set(apkRecords.map((a) => a.malwareFamily).filter(Boolean))] as string[];
  const banks = [...new Set(apkRecords.map((a) => a.targetBank))];

  const filtered = apkRecords.filter((apk) => {
    if (search && !apk.apkName.toLowerCase().includes(search.toLowerCase()) &&
      !apk.packageName.toLowerCase().includes(search.toLowerCase()) &&
      !apk.sha256.toLowerCase().includes(search.toLowerCase()) &&
      !(apk.malwareFamily || "").toLowerCase().includes(search.toLowerCase()))
      return false;
    if (severityFilter !== "All" && apk.severity !== severityFilter) return false;
    if (familyFilter !== "All" && apk.malwareFamily !== familyFilter) return false;
    if (bankFilter !== "All" && apk.targetBank !== bankFilter) return false;
    if (statusFilter !== "All" && apk.status !== statusFilter) return false;
    return true;
  });

  const resetFilters = () => {
    setSearch("");
    setSeverityFilter("All");
    setFamilyFilter("All");
    setBankFilter("All");
    setStatusFilter("All");
  };

  return (
    <AnimatedPage>
      <PageHeader
        category="Repository"
        title="APK Investigations"
        subtitle={`${apkRecords.length} samples indexed. Filter by severity, malware family, bank, certificate, or campaign.`}
        actions={
          <button className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm font-medium text-slate-300 hover:bg-white/[0.08] transition-colors">
            <Download size={14} />
            Export
          </button>
        }
      />

      {/* Filters */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl mb-6">
        <div className="p-4 flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 flex-1 min-w-[280px]">
            <Search size={14} className="text-slate-500" />
            <input
              type="text"
              placeholder="Search by APK name, package, SHA256, family..."
              className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none flex-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex items-center gap-3">
            <FilterSelect
              label="Severity"
              value={severityFilter}
              onChange={setSeverityFilter}
              options={["All", "CRITICAL", "HIGH", "MEDIUM", "LOW"]}
            />
            <FilterSelect
              label="Family"
              value={familyFilter}
              onChange={setFamilyFilter}
              options={["All", ...families]}
            />
            <FilterSelect
              label="Bank"
              value={bankFilter}
              onChange={setBankFilter}
              options={["All", ...banks]}
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={["All", "Open", "Investigating", "Resolved", "Escalated"]}
            />
            <button
              onClick={resetFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0d1425] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {["APK Name", "Package", "SHA256", "Risk", "Severity", "Family", "Campaign", "Uploaded", "Action"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((apk) => (
                <tr
                  key={apk.id}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => navigate(`/investigations/${apk.id}`)}
                >
                  <td className="px-5 py-3.5 text-sm font-medium text-white">
                    {apk.apkName}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-400 font-mono">
                    {apk.packageName}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-500 font-mono">
                    {truncateHash(apk.sha256)}
                  </td>
                  <td className="px-5 py-3.5">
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
                  <td className="px-5 py-3.5">
                    <SeverityBadge severity={apk.severity} />
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-400">
                    {apk.malwareFamily || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-400">
                    {apk.campaign || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-500">
                    {apk.uploadDate}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                      Open <ChevronRight size={14} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-500">
            No APK records match your filters.
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}

// Filter Select Component
function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <div className="text-[10px] font-semibold tracking-[0.12em] uppercase text-slate-500 mb-1">
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-slate-300 outline-none appearance-none cursor-pointer hover:border-white/[0.15] transition-colors min-w-[100px]"
      >
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#111827]">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
