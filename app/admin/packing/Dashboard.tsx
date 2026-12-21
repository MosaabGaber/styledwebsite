"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LogOut, RefreshCw, Search } from "lucide-react";
import type { PackingOrder } from "@/lib/admin/types";
import { logout } from "../actions";
import OrderCard from "./OrderCard";
import PullList from "./PullList";

const REFRESH_MS = 60_000;
const RECENT_MS = 14 * 24 * 60 * 60 * 1000;
const PAGE_SIZE = 24;
/** How long a card stays put after a tap, so the switch is seen moving. */
const LINGER_MS = 700;

type Tab = "todo" | "packed" | "all";
const TABS: { id: Tab; label: string }[] = [
  { id: "todo", label: "To pack" },
  { id: "packed", label: "Packed" },
  { id: "all", label: "All" },
];

interface Toast {
  text: string;
  isError?: boolean;
  undo?: PackingOrder;
}

const cairoDay = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

function matches(order: PackingOrder, query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  if (order.customerName.toLowerCase().includes(text)) return true;
  if (order.trackingNumber?.toLowerCase().includes(text)) return true;
  // Phones are typed with or without spaces, +20 or the leading 0.
  const digits = text.replace(/[\s()+-]/g, "").replace(/^(20|0)(?=\d{3})/, "");
  return /^\d+$/.test(digits) && order.phone.replace(/\D/g, "").includes(digits);
}

export default function Dashboard() {
  const [orders, setOrders] = useState<PackingOrder[] | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("todo");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [saving, setSaving] = useState<ReadonlySet<number>>(new Set());
  const [lingering, setLingering] = useState<ReadonlySet<number>>(new Set());
  const [toast, setToast] = useState<Toast | null>(null);
  /** Goes up whenever a toggle starts or ends; a refresh that overlaps one is out of date. */
  const revision = useRef(0);
  const pendingSaves = useRef(0);

  const load = useCallback(async () => {
    setLoading(true);
    const startedAt = revision.current;
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      if (response.status === 401) {
        window.location.reload(); // signed out: the page redirects to the login
        return;
      }
      if (!response.ok) throw new Error(String(response.status));
      const body: { orders: PackingOrder[] } = await response.json();
      if (startedAt === revision.current && pendingSaves.current === 0) {
        setOrders(body.orders);
        setLoadedAt(Date.now());
      }
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void load();
    };
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.isError ? 7000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const toggle = async (order: PackingOrder) => {
    const packed = !order.packed;
    const apply = (change: Pick<PackingOrder, "packed" | "packedAt">) =>
      setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, ...change } : o)) ?? null);
    const mark = (set: typeof setSaving, on: boolean) =>
      set((ids) => {
        const next = new Set(ids);
        if (on) next.add(order.id);
        else next.delete(order.id);
        return next;
      });

    revision.current++;
    pendingSaves.current++;
    apply({ packed, packedAt: packed ? new Date().toISOString() : null });
    mark(setSaving, true);
    mark(setLingering, true);
    setTimeout(() => mark(setLingering, false), LINGER_MS);

    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packed }),
      });
      if (response.status === 401) {
        window.location.reload(); // signed out: the page redirects to the login
        return;
      }
      if (!response.ok) throw new Error(String(response.status));
      const saved: Pick<PackingOrder, "packed" | "packedAt"> = await response.json();
      apply(saved);
      setToast({
        text: `Order #${order.id} ${packed ? "packed" : "moved back to To pack"}`,
        undo: { ...order, ...saved },
      });
    } catch {
      apply({ packed: order.packed, packedAt: order.packedAt });
      setToast({ text: `Order #${order.id} was not saved. Check your connection and try again.`, isError: true });
    } finally {
      revision.current++;
      pendingSaves.current--;
      mark(setSaving, false);
    }
  };

  const copy = async (trackingNumber: string) => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setToast({ text: `Copied ${trackingNumber}` });
    } catch {
      setToast({ text: "Could not copy the tracking number.", isError: true });
    }
  };

  const all = orders ?? [];
  const isRecent = (o: PackingOrder) => loadedAt - Date.parse(o.createdAt) < RECENT_MS;
  const todo = all.filter((o) => !o.packed && isRecent(o));
  const olderCount = all.filter((o) => !o.packed && !isRecent(o)).length;
  const today = cairoDay(new Date(loadedAt));
  const packedToday = all.filter((o) => o.packed && o.packedAt && cairoDay(new Date(o.packedAt)) === today).length;
  const missingBosta = todo.filter((o) => !o.shipment).length;

  const inTab = all.filter((o) => {
    if (tab === "all") return true;
    const belongs = tab === "packed" ? o.packed : !o.packed && isRecent(o);
    return belongs || lingering.has(o.id);
  });
  const found = inTab.filter((o) => matches(o, query));
  const shown = found.slice(0, visible);

  const counts = [
    { label: "To pack", value: todo.length, color: "text-amber-200" },
    { label: "Packed today", value: packedToday, color: "text-emerald-200" },
    { label: "Missing Bosta", value: missingBosta, color: missingBosta ? "text-red-200" : "" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
      <header className="glass glass-bar p-4 sm:p-5 lg:sticky lg:top-4 lg:z-20 lg:flex lg:items-center lg:gap-8">
        <h1 className="sr-only">Packing</h1>
        <dl className="grid flex-none grid-cols-3 gap-4 lg:gap-8">
          {counts.map(({ label, value, color }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-white/75">{label}</dt>
              <dd className={`text-3xl font-bold tabular-nums leading-tight ${color}`}>{orders ? value : "–"}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex gap-2 lg:mt-0 lg:flex-1">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/70" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Name, phone or tracking"
              aria-label="Search by name, phone or tracking number"
              className="field w-full pl-12 pr-3"
            />
          </div>
          <button type="button" onClick={() => load()} disabled={loading} aria-label="Refresh" className="icon-button">
            <RefreshCw className={`h-5 w-5 ${loading ? "admin-spin" : ""}`} aria-hidden />
          </button>
          <form action={logout}>
            <button type="submit" aria-label="Sign out" className="icon-button">
              <LogOut className="h-5 w-5" aria-hidden />
            </button>
          </form>
        </div>
      </header>

      <div role="group" aria-label="Show orders" className="glass mt-4 grid grid-cols-3 gap-1 p-1.5 sm:max-w-md">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setVisible(PAGE_SIZE);
            }}
            className={`min-h-12 rounded-[21px] font-semibold transition-colors ${
              tab === id ? "bg-white/20 text-white" : "text-white/75"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loadFailed && (
        <p role="alert" className="glass mt-4 px-5 py-4 text-red-100">
          Could not load the latest orders. {orders ? "Showing the last ones loaded." : "Tap refresh to try again."}
        </p>
      )}

      {tab === "todo" && <PullList orders={todo} />}

      {!orders ? (
        !loadFailed && (
          <div role="status" className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <span className="sr-only">Loading orders</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass h-[560px] opacity-60" />
            ))}
          </div>
        )
      ) : (
        <>
          <div className="mt-5 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((order) => (
              <OrderCard key={order.id} order={order} saving={saving.has(order.id)} onToggle={toggle} onCopy={copy} />
            ))}
          </div>
          {found.length === 0 && (
            <p className="glass px-5 py-10 text-center text-white/85">
              {query.trim()
                ? `No orders match “${query.trim()}”${tab === "all" ? "." : " in this tab. Try All."}`
                : tab === "todo"
                  ? "Everything is packed."
                  : "No orders here yet."}
            </p>
          )}
          {found.length > shown.length && (
            <button type="button" onClick={() => setVisible((n) => n + PAGE_SIZE)} className="glass mt-5 min-h-14 w-full font-semibold">
              Show more ({found.length - shown.length} left)
            </button>
          )}
          {tab === "todo" && olderCount > 0 && (
            <p className="mt-6 text-center text-sm text-white/75">
              Showing the last 14 days. {olderCount} older unpacked {olderCount === 1 ? "order is" : "orders are"} under All.
            </p>
          )}
        </>
      )}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex justify-center"
      >
        {toast && (
          <div
            className={`glass pointer-events-auto flex min-h-14 items-center gap-4 px-5 ${
              toast.isError ? "bg-red-900/90!" : "bg-indigo-950/90!"
            }`}
          >
            <span className="py-3">{toast.text}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  void toggle(toast.undo!);
                }}
                className="min-h-12 px-2 font-semibold underline underline-offset-4"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
