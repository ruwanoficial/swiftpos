import { createAdminClient } from "@/lib/supabase/admin";
import { format, formatDistanceToNow } from "date-fns";
import { User } from "lucide-react";

export const metadata = { title: "Users — Admin" };

export default async function AdminUsersPage() {
  const admin = createAdminClient();

  const { data: users } = await admin
    .from("users")
    .select("id, full_name, email, role, is_active, created_at, last_login_at, shops(name, slug)")
    .order("created_at", { ascending: false });

  const ROLE_STYLE = {
    owner:   "bg-blue-500/15 text-blue-700",
    manager: "bg-blue-500/15 text-blue-700",
    cashier: "bg-gray-500/15 text-slate-600",
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-sm text-slate-600 mt-0.5">{users?.length ?? 0} total users across all shops</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">User</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Shop</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Role</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Joined</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Last login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(users ?? []).map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <User className="w-3.5 h-3.5 text-blue-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{u.full_name}</p>
                      <p className="text-xs text-slate-600">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-slate-600 text-xs">{u.shops?.name ?? "—"}</td>
                <td className="px-6 py-3.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${ROLE_STYLE[u.role] ?? "bg-gray-500/15 text-slate-600"}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-slate-600 text-xs">{format(new Date(u.created_at), "MMM d, yyyy")}</td>
                <td className="px-6 py-3.5 text-slate-600 text-xs">
                  {u.last_login_at ? formatDistanceToNow(new Date(u.last_login_at), { addSuffix: true }) : "Never"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
