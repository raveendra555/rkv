import { cn, formatCurrency } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: number;
  prefix?: string;
  isCurrency?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon,
  change,
  prefix,
  isCurrency,
  className,
}: StatCardProps) {
  const displayValue = isCurrency
    ? formatCurrency(Number(value))
    : `${prefix || ""}${Number(value).toLocaleString()}`;

  const isPositive = (change ?? 0) >= 0;

  return (
    <div
      className={cn(
        "rounded-xl bg-white border border-gray-100 shadow-card p-6",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{displayValue}</p>
          {change !== undefined && (
            <div
              className={cn(
                "mt-2 flex items-center gap-1 text-xs font-medium",
                isPositive ? "text-green-600" : "text-red-500"
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              <span>
                {isPositive ? "+" : ""}
                {change.toFixed(1)}% vs last month
              </span>
            </div>
          )}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-luxury-red-50 text-luxury-red-700">
          {icon}
        </div>
      </div>
    </div>
  );
}
