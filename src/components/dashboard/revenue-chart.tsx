"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";
import type { RevenueDataPoint } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface RevenueChartProps {
  data: RevenueDataPoint[];
  showCommissions?: boolean;
}

export function RevenueChart({ data, showCommissions }: RevenueChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#c80d0d" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#c80d0d" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorCommissions" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          formatter={(value: number, name: string) => [
            formatCurrency(value),
            name === "revenue" ? "Revenue" : "Commissions",
          ]}
          contentStyle={{
            borderRadius: "12px",
            border: "1px solid #f3f4f6",
            boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
            fontSize: "12px",
          }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#c80d0d"
          strokeWidth={2}
          fill="url(#colorRevenue)"
        />
        {showCommissions && (
          <Area
            type="monotone"
            dataKey="commissions"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#colorCommissions)"
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
