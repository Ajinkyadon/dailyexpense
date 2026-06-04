"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { PAYMENT_METHODS, UPI_APPS } from "@/lib/constants";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const TYPES = [
  { value: "EXPENSE", label: "Expense", icon: "💸", color: "bg-red-500" },
  { value: "INCOME", label: "Income", icon: "💰", color: "bg-green-500" },
  { value: "UPI", label: "UPI", icon: "📱", color: "bg-blue-500" },
];

export default function AddTransactionPage() {
  const router = useRouter();
  const [type, setType] = useState("EXPENSE");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [upiId, setUpiId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    if (type === "UPI") setPaymentMethod("UPI");
    else if (paymentMethod === "UPI") setPaymentMethod("CASH");
  }, [type]);

  const handleNumberClick = (val: string) => {
    if (val === "⌫") {
      setAmount((a) => a.slice(0, -1));
    } else if (val === "." && amount.includes(".")) {
      return;
    } else if (amount.length >= 10) {
      return;
    } else {
      setAmount((a) => a + val);
    }
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount, categoryId, description, date, paymentMethod, upiId }),
      });
      if (!res.ok) throw new Error();
      toast.success("Transaction saved!");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const activeType = TYPES.find((t) => t.value === type)!;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 text-gray-600">
            ←
          </button>
          <h1 className="text-lg font-bold text-gray-900">Add Transaction</h1>
        </div>

        {/* Type selector */}
        <div className="flex gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={cn(
                "flex-1 py-3 rounded-2xl flex flex-col items-center gap-1 transition-all border-2",
                type === t.value
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-gray-100 bg-gray-50"
              )}
            >
              <span className="text-xl">{t.icon}</span>
              <span className={cn("text-xs font-semibold", type === t.value ? "text-indigo-700" : "text-gray-500")}>
                {t.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col px-4 pt-4 gap-4 overflow-y-auto">
        {/* Amount display */}
        <div className="text-center">
          <p className="text-sm text-gray-400 mb-1">{activeType.label} Amount</p>
          <p className="text-5xl font-bold text-gray-900">
            ₹{amount || "0"}
          </p>
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2">
          {["1","2","3","4","5","6","7","8","9",".","0","⌫"].map((k) => (
            <button
              key={k}
              onClick={() => handleNumberClick(k)}
              className="h-14 rounded-2xl bg-gray-100 text-xl font-semibold text-gray-700 active:bg-gray-200 transition-colors"
            >
              {k}
            </button>
          ))}
        </div>

        {/* Category */}
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">CATEGORY</p>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-2xl border-2 transition-all",
                  categoryId === c.id ? "border-indigo-500 bg-indigo-50" : "border-transparent bg-gray-50"
                )}
              >
                <span className="text-2xl">{c.icon}</span>
                <span className="text-[9px] font-medium text-gray-600 text-center leading-tight">{c.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Payment method */}
        {type !== "UPI" && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">PAYMENT METHOD</p>
            <div className="flex gap-2">
              {PAYMENT_METHODS.filter((p) => p.value !== "UPI").map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPaymentMethod(p.value)}
                  className={cn(
                    "flex-1 py-2 rounded-xl border-2 flex flex-col items-center gap-1 text-xs font-medium transition-all",
                    paymentMethod === p.value ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100 text-gray-500"
                  )}
                >
                  <span>{p.icon}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* UPI App (when type = UPI) */}
        {type === "UPI" && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">UPI APP</p>
            <div className="flex gap-2 flex-wrap">
              {UPI_APPS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setUpiId(u.id)}
                  className={cn(
                    "py-2 px-3 rounded-xl border-2 text-xs font-medium transition-all",
                    upiId === u.id ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100 text-gray-500"
                  )}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">DESCRIPTION (optional)</p>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Lunch at café"
            className="w-full bg-gray-50 rounded-2xl px-4 py-3 text-sm text-gray-800 outline-none border-2 border-transparent focus:border-indigo-300 transition-colors"
          />
        </div>

        {/* Date */}
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">DATE</p>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-gray-50 rounded-2xl px-4 py-3 text-sm text-gray-800 outline-none border-2 border-transparent focus:border-indigo-300 transition-colors"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={saving || !amount}
          className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-200 active:scale-95 transition-all disabled:opacity-60 mb-4"
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            `Save ${activeType.label}`
          )}
        </button>
      </div>
    </div>
  );
}
