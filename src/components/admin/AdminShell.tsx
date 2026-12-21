"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { refreshCatalog } from "@/app/admin/actions";
import { adminDb, field } from "@/lib/admin";

type Ctx = { session: Session; publish: () => Promise<boolean> };
const AdminCtx = createContext<Ctx | null>(null);
export function useAdmin(): Ctx {
  const c = use(AdminCtx);
  if (!c) throw new Error("useAdmin outside AdminShell");
  return c;
}

const NAV = [
  { href: "/admin", label: "الطلبات" },
  { href: "/admin/products", label: "المنتجات" },
  { href: "/admin/settings", label: "الأسعار" },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const path = usePathname();

  useEffect(() => {
    const db = adminDb();
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p className="p-10 text-center text-mute">جاري التحميل…</p>;
  if (!session) return <Login />;

  const isAdmin = session.user.app_metadata?.role === "admin";
  const signOut = () => adminDb().auth.signOut();
  const publish = async () => (await refreshCatalog(session.access_token)).ok;

  return (
    <AdminCtx value={{ session, publish }}>
      <header className="sticky top-0 z-30 bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/admin" className="text-lg font-extrabold">وردة <span className="hidden text-sm font-semibold text-white/60 sm:inline">· الإدارة</span></Link>
          <nav className="no-scrollbar ms-2 flex flex-1 gap-1 overflow-x-auto">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${path === n.href ? "bg-white text-ink" : "text-white/80 hover:bg-white/10"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <a href="/ar" target="_blank" className="hidden text-sm text-white/70 hover:text-white sm:inline">الموقع</a>
          <button onClick={signOut} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-white/80 hover:bg-white/10">خروج</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5">
        {isAdmin ? (
          children
        ) : (
          <div className="mx-auto max-w-md rounded-2xl bg-white p-6 text-center">
            <p className="font-bold">الحساب ده مالوش صلاحية الإدارة.</p>
            <p className="mt-2 text-sm text-mute">ادخل بحساب الأدمن، أو اطلب تفعيل الصلاحية للحساب ده.</p>
          </div>
        )}
      </main>
    </AdminCtx>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await adminDb().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(error.message === "Invalid login credentials" ? "الإيميل أو كلمة السر غلط." : "تعذّر الدخول، جرّب تاني.");
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm">
        <p className="text-center text-2xl font-extrabold text-primary">وردة</p>
        <h1 className="mt-1 text-center text-sm text-mute">دخول لوحة التحكم</h1>
        <label className="mt-6 block text-sm font-semibold">
          الإيميل
          <input type="email" dir="ltr" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1.5`} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          كلمة السر
          <input type="password" dir="ltr" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} mt-1.5`} />
        </label>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-primary">{error}</p>}
        <button disabled={busy} className="mt-6 min-h-12 w-full rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60">
          {busy ? "جاري الدخول…" : "دخول"}
        </button>
      </form>
    </div>
  );
}
