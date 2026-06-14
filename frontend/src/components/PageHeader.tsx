import type { ReactNode } from "react";

interface PageHeaderProps {
  category: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageHeader({ category, title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-cyan-400 mb-1">
          {category}
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mb-1">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500 max-w-xl">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}
