"use client";

import { useEffect, useState, useCallback } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { PAYMENT_METHODS, UPI_APPS } from "@/lib/constants";
import { NewCategoryModal, type Category } from "@/components/NewCategoryModal";

interface Transaction {
  id: string;
  type: "EXPENSE" | "INCOME" | "UPI";
  amount: number;
  description: string | null;
  date: string;
  paymentMethod: string;
  upiId: string | null;
  category: { id: string; name: string; icon: string; color: string } | null;
}

const TYPE_FILTERS = [
  { value: "", label: "All" },
  { value: "EXPENSE", label: "Expense" },
  { value: "INCOME", label: "Income" },
  { value: "UPI", label: "UPI" },
];

const TYPES = [
  { value: "EXPENSE", label: "Expense", accent: "bg-rose-500" },
  { value: "INCOME", label: "Income", accent: "bg-emerald-500" },
  { value: "UPI", label: "UPI", accent: "bg-blue-500" },
];

const NUMPAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

// ── Edit bottom sheet ──────────────────────────────────────────────
function EditSheet({
  tx,
  categories,
  onClose,
  onSaved,
  onCategoryCreated,
}: {
  tx: Transaction;
  categories: Category[];
  onClose: () => void;
  onSaved: (updated: Transaction) => void;
  onCategoryCreated: (c: Category) => void;
}) {
  const [type, setType] = useState(tx.type);
  const [amount, setAmount] = useState(String(tx.amount));
  const [categoryId, setCategoryId] = useState(tx.category?.id ?? "");
  const [description, setDescription] = useState(tx.description ?? "");
  const [date, setDate] = useState(tx.date.split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState(tx.paymentMethod);
  const [upiId, setUpiId] = useState(tx.upiId ?? "");
  const [saving, setSaving] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);

  const handleNumberClick = (val: string) => {
    if (val === "⌫") return setAmount((a) => a.slice(0, -1));
    if (val === "." && amount.includes(".")) return;
    if (amount.length >= 10) return;
    setAmount((a) => a + val);
  };

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) return toast.error("Enter a valid amount");
    setSaving(true);
    try {
      const res = await fetch(`/api/transactions/${tx.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount, categoryId, description, date, paymentMethod, upiId }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      toast.success("Updated!");
      onSaved(updated);
    } catch {
      toast.error("Failed to update.");
    } finally {
      setSaving(false);
    }
  };

  const activeType = TYPES.find((t) => t.value === type)!;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />
      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl max-h-[92vh] overflow-y-auto max-w-md mx-auto">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div className="px-4 pb-2 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Edit Transaction</h2>
          <button onClick={onClose} className="text-gray-400 text-xl leading-none">×</button>
        </div>

        {/* Type selector */}
        <div className="flex gap-2 px-4 pt-1 pb-3">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => {
                setType(t.value as typeof type);
                if (t.value === "UPI") setPaymentMethod("UPI");
                else if (paymentMethod === "UPI") setPaymentMethod("CASH");
              }}
              className={cn(
                "flex-1 py-2 rounded-full text-xs font-bold transition-all",
                type === t.value ? `${t.accent} text-white` : "bg-gray-100 text-gray-400"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Amount */}
        <div className="text-center py-2 px-4">
          <p className="text-xs text-gray-400 mb-1">{activeType.label}</p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-2xl text-gray-300 font-light">₹</span>
            <span className={cn("text-5xl font-bold tabular-nums", amount ? "text-gray-900" : "text-gray-300")}>
              {amount || "0"}
            </span>
          </div>
        </div>

        {/* Category scroll */}
        <div className="px-4 mb-2">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Category</p>
            <button
              onClick={() => setShowNewCategory(true)}
              className="flex items-center gap-1 text-[10px] font-semibold text-indigo-500 bg-indigo-50 px-2 py-1 rounded-full"
            >
              <span>+</span> New
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={cn(
                  "flex-shrink-0 flex flex-col items-center gap-1 w-14 py-2 rounded-2xl border-2 transition-all",
                  categoryId === c.id ? "border-indigo-500 bg-indigo-50" : "border-transparent bg-gray-50"
                )}
              >
                <span className="text-xl">{c.icon}</span>
                <span className="text-[8px] font-medium text-gray-500 leading-tight text-center">{c.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {showNewCategory && (
          <NewCategoryModal
            onClose={() => setShowNewCategory(false)}
            onCreated={(c) => {
              onCategoryCreated(c);
              setCategoryId(c.id);
              setShowNewCategory(false);
            }}
          />
        )}

        {/* Payment / UPI */}
        <div className="px-4 mb-3">
          {type !== "UPI" ? (
            <div className="flex gap-2">
              {PAYMENT_METHODS.filter((p) => p.value !== "UPI").map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPaymentMethod(p.value)}
                  className={cn(
                    "flex-1 py-1.5 rounded-full text-xs font-semibold border-2 transition-all",
                    paymentMethod === p.value ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100 bg-gray-50 text-gray-400"
                  )}
                >
                  {p.icon} {p.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {UPI_APPS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setUpiId(u.id)}
                  className={cn(
                    "flex-shrink-0 py-1.5 px-3 rounded-full text-xs font-semibold border-2 transition-all",
                    upiId === u.id ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100 bg-gray-50 text-gray-400"
                  )}
                >
                  {u.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Note + Date */}
        <div className="flex gap-2 px-4 mb-3">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="✏️ Note"
            className="flex-1 bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-700 outline-none border-2 border-transparent focus:border-indigo-300 transition-colors"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-36 bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-700 outline-none border-2 border-transparent focus:border-indigo-300 transition-colors"
          />
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2 px-4 mb-3">
          {NUMPAD.map((k) => (
            <button
              key={k}
              onClick={() => handleNumberClick(k)}
              className="h-12 rounded-2xl bg-gray-50 text-lg font-semibold text-gray-700 active:bg-gray-200 transition-colors"
            >
              {k}
            </button>
          ))}
        </div>

        {/* Save */}
        <div className="px-4 pb-8">
          <button
            onClick={handleSave}
            disabled={saving || !amount}
            className={cn(
              "w-full py-3.5 rounded-2xl font-bold text-white transition-all active:scale-95 disabled:opacity-50",
              activeType.accent
            )}
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : "Update Transaction"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Main page ──────────────────────────────────────────────────────
export default function HistoryPage() {
  const now = new Date();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [swipedId, setSwipedId] = useState<string | null>(null);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ month: String(month), year: String(year), limit: "100" });
    if (typeFilter) params.set("type", typeFilter);
    fetch(`/api/transactions?${params}`)
      .then((r) => r.json())
      .then((data) => { setTransactions(data); setLoading(false); });
  }, [month, year, typeFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = transactions.filter((t) =>
    !search || [t.description, t.category?.name].some((v) => v?.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDeleteConfirm = async (id: string) => {
    try {
      await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.success("Moved to trash");
    } catch {
      toast.error("Failed to delete");
    }
    setDeleteTx(null);
    setSwipedId(null);
  };

  const handleSaved = (updated: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditTx(null);
  };

  const monthName = new Date(year, month - 1).toLocaleString("default", { month: "short", year: "numeric" });

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">History</h1>
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-3 py-2">
          <button
            onClick={() => { if (month === 1) { setMonth(12); setYear(year - 1); } else setMonth(month - 1); }}
            className="text-gray-500 px-1"
          >‹</button>
          <span className="text-xs font-semibold text-gray-700 w-20 text-center">{monthName}</span>
          <button
            onClick={() => { if (month === 12) { setMonth(1); setYear(year + 1); } else setMonth(month + 1); }}
            className="text-gray-500 px-1"
          >›</button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input
          type="text"
          placeholder="Search transactions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-100 rounded-2xl pl-10 pr-4 py-3 text-sm outline-none"
        />
      </div>

      {/* Type filter */}
      <div className="flex gap-2">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setTypeFilter(f.value)}
            className={cn(
              "flex-1 py-2 rounded-xl text-xs font-semibold transition-all",
              typeFilter === f.value ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm font-medium">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => (
            <div key={t.id} className="relative overflow-hidden rounded-2xl">
              {/* Delete action */}
              <div className="absolute inset-y-0 right-0 flex items-center">
                <button
                  onClick={() => { setDeleteTx(t); setSwipedId(null); }}
                  className="h-full w-20 bg-red-500 text-white text-xs font-semibold flex items-center justify-center rounded-r-2xl"
                >
                  🗑️ Delete
                </button>
              </div>

              {/* Transaction row */}
              <div
                className={cn(
                  "bg-white flex items-center gap-3 px-4 py-3 shadow-sm border border-gray-100 relative transition-transform",
                  swipedId === t.id ? "-translate-x-20" : "translate-x-0"
                )}
                onTouchStart={() => setSwipedId(swipedId === t.id ? null : t.id)}
                onClick={() => {
                  if (swipedId === t.id) {
                    setSwipedId(null);
                  } else {
                    setEditTx(t);
                  }
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: t.category?.color ? `${t.category.color}20` : "#f3f4f6" }}
                >
                  {t.category?.icon || (t.type === "INCOME" ? "💰" : t.type === "UPI" ? "📱" : "💸")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {t.description || t.category?.name || t.type}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t.paymentMethod}</span>
                    {t.category && (
                      <span className="text-xs text-gray-400">{t.category.name}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn("text-sm font-bold whitespace-nowrap",
                    t.type === "INCOME" ? "text-green-600" : "text-gray-800")}>
                    {t.type === "INCOME" ? "+" : "-"}{formatCurrency(t.amount)}
                  </span>
                  <span className="text-[10px] text-gray-300">tap to edit</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit sheet */}
      {editTx && (
        <EditSheet
          tx={editTx}
          categories={categories}
          onClose={() => setEditTx(null)}
          onSaved={handleSaved}
          onCategoryCreated={(c) => setCategories((prev) => [...prev, c])}
        />
      )}

      {/* Delete confirmation sheet */}
      {deleteTx && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setDeleteTx(null)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl max-w-md mx-auto pb-8">
            <div className="flex justify-center pt-3 pb-4">
              <div className="w-10 h-1 bg-gray-200 rounded-full" />
            </div>
            <div className="px-4 pb-4 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3"
                style={{ backgroundColor: deleteTx.category?.color ? `${deleteTx.category.color}20` : "#f3f4f6" }}>
                {deleteTx.category?.icon || (deleteTx.type === "INCOME" ? "💰" : deleteTx.type === "UPI" ? "📱" : "💸")}
              </div>
              <p className="font-bold text-gray-900 text-base">
                {deleteTx.description || deleteTx.category?.name || deleteTx.type}
              </p>
              <p className="text-2xl font-bold mt-1 mb-1 text-gray-800">
                {deleteTx.type === "INCOME" ? "+" : "-"}{formatCurrency(deleteTx.amount)}
              </p>
              <p className="text-xs text-gray-400 mb-6">{formatDate(deleteTx.date)} · {deleteTx.paymentMethod}</p>
              <p className="text-sm text-gray-500 mb-6">This will move the transaction to trash. You can restore it later.</p>
              <button
                onClick={() => handleDeleteConfirm(deleteTx.id)}
                className="w-full py-3.5 rounded-2xl font-bold text-white bg-red-500 active:scale-95 transition-all mb-3"
              >
                Move to Trash
              </button>
              <button
                onClick={() => setDeleteTx(null)}
                className="w-full py-3.5 rounded-2xl font-bold text-gray-600 bg-gray-100 active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
