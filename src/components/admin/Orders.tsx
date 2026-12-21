"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminDb, cairoToday, egp, field, fmtDate, fmtTime, PAYMENT_LABEL, STATUS_LABEL, STATUS_STYLE, type Status } from "@/lib/admin";
import OrderDetail from "./OrderDetail";

export type OrderItem = {
  id: number;
  kind: "product" | "custom";
  name_ar: string;
  size_slug: string | null;
  details: { container?: string; paper?: string | null; flowers?: { flower: string; color: string; qty: number }[]; note?: string | null };
  card: { design?: string; to?: string; from?: string; message?: string; anon?: boolean } | null;
  addons: string[];
  qty: number;
  unit_price: number;
};

export type Order = {
  id: string;
  order_no: string;
  status: Status;
  recipient_name: string;
  recipient_phone: string;
  recipient_is_sender: boolean;
  sender_name: string | null;
  sender_phone: string | null;
  address: { street?: string; floor?: string; landmark?: string } | null;
  unknown_address: boolean;
  surprise: boolean;
  delivery_date: string;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  admin_note: string | null;
  photo_url: string | null;
  track_token: string;
  payment_proof: string | null;
  payment_proof_at: string | null;
  lang: string;
  created_at: string;
  area: { name_ar: string; city_ar: string } | null;
  slot: { label_ar: string; label_en: string | null } | null;
  order_items: OrderItem[];
};

export type Names = Record<string, string>;

const FILTERS = [
  { id: "open", label: "شغالة" },
  { id: "new", label: "جديدة" },
  { id: "today", label: "توصيل النهارده" },
  { id: "tomorrow", label: "بكرة" },
  { id: "done", label: "اتسلّمت" },
  { id: "all", label: "الكل" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

const SELECT =
  "id,order_no,status,recipient_name,recipient_phone,recipient_is_sender,sender_name,sender_phone,address,unknown_address,surprise,delivery_date,payment_method,payment_status,payment_proof,payment_proof_at,subtotal,delivery_fee,total,admin_note,photo_url,track_token,lang,created_at,area:delivery_areas(name_ar,city_ar),slot:delivery_slots(label_ar,label_en),order_items(id,kind,name_ar,size_slug,details,card,addons,qty,unit_price)";

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [names, setNames] = useState<Names>({});
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("open");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await adminDb().from("orders").select(SELECT).order("created_at", { ascending: false }).limit(300);
    if (error) setError("تعذّر تحميل الطلبات. اتأكد من الاتصال وجرّب تاني.");
    else {
      setError("");
      setOrders(data as unknown as Order[]);
    }
  }, []);

  useEffect(() => {
    // Initial load, then poll every 30 seconds so new orders show up on their own.
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 30_000);
    const db = adminDb();
    Promise.all([
      db.from("sizes").select("slug,name_ar"),
      db.from("addons").select("slug,name_ar"),
      db.from("card_designs").select("slug,name_ar"),
      db.from("containers").select("slug,name_ar"),
      db.from("wrap_colors").select("slug,name_ar"),
      db.from("flowers").select("slug,name_ar"),
      db.from("flower_colors").select("flower_slug,slug,name_ar"),
    ]).then(([sizes, addons, cards, containers, wraps, flowers, colors]) => {
      const n: Names = {};
      const put = (prefix: string, rows: { slug: string; name_ar: string }[] | null) => rows?.forEach((r) => (n[`${prefix}:${r.slug}`] = r.name_ar));
      put("size", sizes.data);
      put("addon", addons.data);
      put("card", cards.data);
      put("container", containers.data);
      put("wrap", wraps.data);
      put("flower", flowers.data);
      colors.data?.forEach((c: { flower_slug: string; slug: string; name_ar: string }) => (n[`color:${c.flower_slug}:${c.slug}`] = c.name_ar));
      setNames(n);
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  const today = cairoToday();
  const newCount = orders?.filter((o) => o.status === "new").length ?? 0;

  useEffect(() => {
    document.title = newCount ? `(${newCount}) طلبات جديدة | وردة` : "الطلبات | وردة";
  }, [newCount]);

  const shown = useMemo(() => {
    if (!orders) return [];
    const term = q.trim().toLowerCase();
    const tomorrow = addDays(today, 1);
    return orders.filter((o) => {
      const open = o.status !== "delivered" && o.status !== "cancelled";
      const ok =
        filter === "all" ||
        (filter === "open" && open) ||
        (filter === "new" && o.status === "new") ||
        (filter === "today" && open && o.delivery_date === today) ||
        (filter === "tomorrow" && open && o.delivery_date === tomorrow) ||
        (filter === "done" && o.status === "delivered");
      if (!ok) return false;
      if (!term) return true;
      return [o.order_no, o.recipient_name, o.recipient_phone, o.sender_name ?? "", o.sender_phone ?? ""].some((v) => v.toLowerCase().includes(term));
    });
  }, [orders, filter, q, today]);

  const counts = useMemo(() => {
    const c = { today: 0, pendingPay: 0, sales: 0 };
    orders?.forEach((o) => {
      if (o.status !== "cancelled" && o.status !== "delivered" && o.delivery_date === today) c.today++;
      if (o.status !== "cancelled" && o.payment_status === "pending" && o.payment_method !== "cod") c.pendingPay++;
      if (o.status !== "cancelled" && o.created_at.slice(0, 7) === today.slice(0, 7)) c.sales += o.total;
    });
    return c;
  }, [orders, today]);

  const open = orders?.find((o) => o.id === openId) ?? null;

  function patched(next: Order) {
    setOrders((list) => list?.map((o) => (o.id === next.id ? next : o)) ?? null);
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="طلبات جديدة" value={String(newCount)} accent={newCount > 0} />
        <Stat label="توصيل النهارده" value={String(counts.today)} />
        <Stat label="مستني تأكيد الدفع" value={String(counts.pendingPay)} />
        <Stat label="مبيعات الشهر" value={egp(counts.sales)} />
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${filter === f.id ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث برقم الطلب أو الاسم أو الموبايل" className={`${field} sm:ms-auto sm:max-w-xs`} />
      </div>

      {error && <p className="mt-4 rounded-xl bg-blush p-3 text-sm font-semibold text-primary">{error}</p>}

      {orders === null ? (
        <p className="py-16 text-center text-mute">جاري تحميل الطلبات…</p>
      ) : shown.length === 0 ? (
        <p className="py-16 text-center text-mute">{orders.length === 0 ? "لسه مفيش طلبات. أول ما عميل يطلب هيظهر هنا." : "مفيش طلبات بالفلتر ده."}</p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {shown.map((o) => (
            <li key={o.id}>
              <button onClick={() => setOpenId(o.id)} className="grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-2xl bg-white p-4 text-start shadow-[0_1px_0_var(--color-line)] hover:ring-2 hover:ring-ring">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-bold" dir="ltr">{o.order_no}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                  {o.payment_method !== "cod" && o.payment_status === "pending" && o.status !== "cancelled" &&
                    (o.payment_proof ? (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-900">إيصال للمراجعة</span>
                    ) : (
                      <span className="rounded-full border border-amber-300 px-2.5 py-0.5 text-xs font-semibold text-amber-800">مستني الدفع</span>
                    ))}
                </span>
                <span className="font-bold">{egp(o.total)}</span>
                <span className="text-sm text-mute">
                  إلى {o.recipient_name} · {o.area?.name_ar ?? "—"}
                </span>
                <span className="text-sm text-mute">{PAYMENT_LABEL[o.payment_method] ?? o.payment_method}</span>
                <span className={`text-sm ${o.delivery_date === today ? "font-bold text-primary" : ""}`}>
                  {o.delivery_date === today ? "النهارده" : fmtDate(o.delivery_date)} · {o.slot?.label_ar}
                </span>
                <span className="text-xs text-mute">{fmtTime(o.created_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && <OrderDetail order={open} names={names} onClose={() => setOpenId(null)} onChange={patched} />}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${accent ? "bg-primary text-white" : "bg-white"}`}>
      <p className={`text-xs ${accent ? "text-white/80" : "text-mute"}`}>{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}

