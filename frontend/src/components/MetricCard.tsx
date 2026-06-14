import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
    label: string;
  };
  accentColor?: string;
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  accentColor,
}: MetricCardProps) {
  const getTrendColor = () => {
    if (!trend) return "";
    switch (trend.direction) {
      case "up":
        return accentColor === "red" ? "text-red-400" : "text-cyan-400";
      case "down":
        return "text-emerald-400";
      case "neutral":
        return "text-slate-500";
    }
  };

  const TrendIcon =
    trend?.direction === "up"
      ? TrendingUp
      : trend?.direction === "down"
      ? TrendingDown
      : Minus;

  return (
    <div className="group relative bg-[#0d1425] border border-white/[0.06] rounded-xl p-5 hover:border-white/[0.10] transition-all duration-300 hover:bg-[#0f1830]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-500">
          {label}
        </span>
        <Icon
          size={15}
          className="text-slate-600 group-hover:text-slate-500 transition-colors"
        />
      </div>

      {/* Value */}
      <div className="text-3xl font-bold text-white tracking-tight mb-2">
        {value}
      </div>

      {/* Trend */}
      {trend && (
        <div className="flex items-center gap-1.5">
          <TrendIcon size={12} className={getTrendColor()} />
          <span className={`text-xs font-medium ${getTrendColor()}`}>
            {trend.value}
          </span>
          <span className="text-xs text-slate-600">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
