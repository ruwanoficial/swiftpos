import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminNav from "./AdminNav";
import { LogOut } from "lucide-react";
import "./admin.css";
import "./directory.css";
const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim();

export const metadata = {
  robots: { index: false, follow: false },
  title: "Ceylonra — Admin",
};

export default async function AdminLayout({ children }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Gate: only the super admin email can access this panel
  if (!SUPER_ADMIN_EMAIL || user.email !== SUPER_ADMIN_EMAIL) {
    redirect("/dashboard");
  }

  return (
    <div className="platform-admin">
      <aside>
        <a className="admin-brand" href="/admin">
          <img width="38" height="35" src="/ceylonra-mail.png" alt="" />
          <span>
            Ceylonra<small>Super admin</small>
          </span>
        </a>
        <AdminNav />
        <footer>
          <span>{user.email}</span>
          <form
            action={async function signOut() {
              "use server";
              const client = await createClient();
              await client.auth.signOut({ scope: "local" });
              redirect("/login");
            }}
          >
            <button>
              <LogOut size={16} />
              Sign out
            </button>
          </form>
        </footer>
      </aside>
      <div className="admin-workspace">{children}</div>
    </div>
  );
}
