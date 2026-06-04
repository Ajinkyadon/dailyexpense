"use client";

import { useEffect, useState, useCallback } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface Transaction {
  id: string;
  type: "EXPENSE" | "INCOME" | "UPI";
  amount: number;
  description: string | null;
  date: string;
  paymentMethod: string;
  upiId: string | null;
  category: { name: string; icon: string; color: string } | null;
}

const TYPE_FILTERS = [
  { value: "", label: "All" },
  { value: "EXPENSE", label: "Expense" },
  { value: "INCOME", label: "Income" },
  { value: "UPI", label: "UPI" },
];

export default function HistoryPage() {
  const now = new Date();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [swipedId, setSwipedId] = useState<string | null>(null);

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

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
    setSwipedId(null);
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
                  onClick={() => handleDelete(t.id)}
                  className="h-full w-20 bg-red-500 text-white text-xs font-semibold flex items-center justify-center rounded-r-2xl"
                >
                  Delete
                </button>
              </div>

              {/* Transaction row */}
              <div
                className={cn(
                  "bg-white flex items-center gap-3 px-4 py-3 shadow-sm border border-gray-100 relative transition-transform",
                  swipedId === t.id ? "-translate-x-20" : "translate-x-0"
                )}
                onTouchStart={() => setSwipedId(swipedId === t.id ? null : t.id)}
                onClick={() => swipedId === t.id ? setSwipedId(null) : undefined}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: t.category?.color ? `${t.category.color}20` : "#f3f4f6" }}>
                  {t.category?.icon || (t.type === "INCOME" ? "💰" : t.type === "UPI" ? "📱" : "💸")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {t.description || t.category?.name || t.type}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t.paymentMethod}</span>
                  </div>
                </div>
                <span className={cn("text-sm font-bold whitespace-nowrap",
                  t.type === "INCOME" ? "text-green-600" : "text-gray-800")}>
                  {t.type === "INCOME" ? "+" : "-"}{formatCurrency(t.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
