import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString();
}

export function truncateHash(hash: string, length = 14): string {
  if (hash.length <= length) return hash;
  return hash.slice(0, length) + "...";
}

export function getSeverityColor(severity: string): string {
  switch (severity.toUpperCase()) {
    case "CRITICAL": return "text-red-400 bg-red-500/10 border-red-500/30";
    case "HIGH": return "text-orange-400 bg-orange-500/10 border-orange-500/30";
    case "MEDIUM": return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
    case "LOW": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    default: return "text-slate-400 bg-slate-500/10 border-slate-500/30";
  }
}

export function getRiskColor(score: number): string {
  if (score >= 80) return "text-red-400";
  if (score >= 60) return "text-orange-400";
  if (score >= 40) return "text-yellow-400";
  return "text-emerald-400";
}

export function getStatusColor(status: string): string {
  switch (status.toUpperCase()) {
    case "ACTIVE": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    case "EMERGING": return "text-cyan-400 bg-cyan-500/10 border-cyan-500/30";
    case "RESOLVED": return "text-slate-400 bg-slate-500/10 border-slate-500/30";
    default: return "text-slate-400 bg-slate-500/10 border-slate-500/30";
  }
}
