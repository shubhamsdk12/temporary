interface StatusBadgeProps {
  status: "ACTIVE" | "EMERGING" | "RESOLVED" | string;
}

const statusConfig: Record<string, { bg: string; text: string }> = {
  ACTIVE: { bg: "bg-emerald-500/10", text: "text-emerald-400" },
  EMERGING: { bg: "bg-cyan-500/10", text: "text-cyan-400" },
  RESOLVED: { bg: "bg-slate-500/10", text: "text-slate-400" },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status.toUpperCase()] || statusConfig.RESOLVED;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 ${config.bg} ${config.text} rounded-full text-[11px] font-semibold tracking-wider border border-current/20`}
    >
      {status.toUpperCase()}
    </span>
  );
}
