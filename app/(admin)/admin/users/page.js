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
    owner:   "bg-violet-500/15 text-violet-400",
    manager: "bg-blue-500/15 text-blue-400",
    cashier: "bg-gray-500/15 text-gray-400",
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-sm text-gray-500 mt-0.5">{users?.length ?? 0} total users across all shops</p>
      </div>

      <div className="bg-[#111] border border-white/8 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-white/8 bg-white/3">
            <tr>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Shop</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
              <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Last login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {(users ?? []).map(u => (
              <tr key={u.id} className="hover:bg-white/3 transition-colors">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                      <User className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{u.full_name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-gray-400 text-xs">{u.shops?.name ?? "—"}</td>
                <td className="px-6 py-3.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${ROLE_STYLE[u.role] ?? "bg-gray-500/15 text-gray-400"}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-gray-500 text-xs">{format(new Date(u.created_at), "MMM d, yyyy")}</td>
                <td className="px-6 py-3.5 text-gray-500 text-xs">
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
