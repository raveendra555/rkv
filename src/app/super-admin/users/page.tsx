import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getAllUsers } from "@/services/user.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { UserActionsClient } from "./user-actions-client";
import { formatDate } from "@/lib/utils";
import { Users } from "lucide-react";

export default async function SuperAdminUsersPage() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: users, pagination } = await getAllUsers(1, 50);

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-500 mt-1">{pagination.total} registered users</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Name", "Email", "Role", "Bookings", "Hotels", "Status", "Joined", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={u.role === "SUPER_ADMIN" ? "danger" : u.role === "ADMIN" ? "warning" : "default"}
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{u._count?.bookings || 0}</td>
                  <td className="px-4 py-3 text-gray-500">{u._count?.hotels || 0}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? "success" : "danger"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <UserActionsClient userId={u.id} isActive={u.isActive} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
