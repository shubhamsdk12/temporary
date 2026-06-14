interface SeverityBadgeProps {
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | string;
  size?: "sm" | "md";
}

const severityConfig: Record<string, { bg: string; text: string; dot: string }> = {
  CRITICAL: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
  HIGH: { bg: "bg-orange-500/10", text: "text-orange-400", dot: "bg-orange-400" },
  MEDIUM: { bg: "bg-yellow-500/10", text: "text-yellow-400", dot: "bg-yellow-400" },
  LOW: { bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" },
};

export default function SeverityBadge({ severity, size = "md" }: SeverityBadgeProps) {
  const config = severityConfig[severity.toUpperCase()] || severityConfig.LOW;
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]";
  const dotSize = size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2";

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${config.bg} ${config.text} ${sizeClasses} rounded-full font-semibold tracking-wider border border-current/20`}
    >
      <span className={`${dotSize} rounded-full ${config.dot}`} />
      {severity.toUpperCase()}
    </span>
  );
}
