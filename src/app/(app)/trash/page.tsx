"use client";

import { useEffect, useState } from "react";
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
  deletedAt: string;
  category: { name: string; icon: string; color: string } | null;
}

export default function TrashPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/transactions/trash")
      .then((r) => r.json())
      .then((data) => { setTransactions(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleRestore = async (id: string) => {
    setRestoring(id);
    try {
      const res = await fetch("/api/transactions/trash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error();
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.success("Restored!");
    } catch {
      toast.error("Failed to restore");
    } finally {
      setRestoring(null);
    }
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-gray-900">Trash</h1>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">{transactions.length}</span>
      </div>
      <p className="text-xs text-gray-400">Deleted transactions. Tap Restore to bring them back.</p>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🗑️</p>
          <p className="text-sm font-medium">Trash is empty</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-3 flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 opacity-50"
                style={{ backgroundColor: t.category?.color ? `${t.category.color}20` : "#f3f4f6" }}
              >
                {t.category?.icon || (t.type === "INCOME" ? "💰" : t.type === "UPI" ? "📱" : "💸")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-500 truncate">
                  {t.description || t.category?.name || t.type}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                  <span className="text-xs text-red-300">deleted {formatDate(t.deletedAt)}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className={cn("text-sm font-bold whitespace-nowrap",
                  t.type === "INCOME" ? "text-green-400" : "text-gray-400")}>
                  {t.type === "INCOME" ? "+" : "-"}{formatCurrency(t.amount)}
                </span>
                <button
                  onClick={() => handleRestore(t.id)}
                  disabled={restoring === t.id}
                  className="text-[10px] font-semibold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full disabled:opacity-50"
                >
                  {restoring === t.id ? "..." : "Restore"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
