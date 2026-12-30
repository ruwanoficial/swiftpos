import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Globe, Mail, LayoutDashboard, Store, Users, CreditCard, BarChart2, Paintbrush, LogOut, ShieldAlert } from "lucide-react";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

const NAV = [
  { href: "/admin",          label: "Overview",  icon: LayoutDashboard },
  { href: "/admin/shops",    label: "Shops",     icon: Store },
  { href: "/admin/domains", label: "Domains", icon: Globe },
  { href: "/admin/users",    label: "Users",     icon: Users },
  { href: "/admin/billing",  label: "Billing",   icon: CreditCard },
  { href: "/admin/email", label: "Email", icon: Mail },
  { href: "/admin/stats",    label: "Analytics", icon: BarChart2 },
  { href: "/admin/branding", label: "Branding",  icon: Paintbrush },
];

export const metadata = {robots:{index:false,follow:false}, title: "Ceylonra — Admin" };

export default async function AdminLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Gate: only the super admin email can access this panel
  if (!SUPER_ADMIN_EMAIL || user.email !== SUPER_ADMIN_EMAIL) {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-white/8 flex flex-col">
        <div className="px-5 py-5 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Ceylonra</p>
              <p className="text-[10px] text-violet-400 font-semibold uppercase tracking-widest">Super Admin</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="px-3 pb-4 border-t border-white/8 pt-3">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
          <form action={async function signOut(){
            "use server";
            const client=await createClient();
            await client.auth.signOut({scope:"local"});
            redirect("/login");
          }}>
            <button className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
