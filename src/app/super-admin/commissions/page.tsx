import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getCommissionSummary } from "@/services/analytics.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DollarSign } from "lucide-react";

export default async function CommissionsPage() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const commissionsData = await getCommissionSummary(1, 50);

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Commissions</h1>
          <p className="text-gray-500 mt-1">Platform earnings and commission tracking</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Total Commission Paid"
            value={commissionsData.totalPaid}
            isCurrency
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatCard
            title="Total Commissions"
            value={commissionsData.pagination.total}
            icon={<DollarSign className="h-5 w-5" />}
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Booking Ref", "Hotel", "Amount", "Rate", "Status", "Created"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {commissionsData.data.map((c: any) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.booking?.bookingRef?.slice(0, 14)}…</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{c.hotel?.name}</td>
                  <td className="px-4 py-3 font-bold text-luxury-red-700">{formatCurrency(Number(c.amount))}</td>
                  <td className="px-4 py-3 text-gray-500">{(c.rate * 100).toFixed(0)}%</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.status === "PAID" ? "success" : c.status === "DISPUTED" ? "danger" : "warning"}>
                      {c.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
              {commissionsData.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">No commissions yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
