"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { PAYMENT_METHODS, UPI_APPS } from "@/lib/constants";
import { NewCategoryModal, type Category } from "@/components/NewCategoryModal";

const TYPES = [
  { value: "EXPENSE", label: "Expense", accent: "bg-rose-500" },
  { value: "INCOME", label: "Income", accent: "bg-emerald-500" },
  { value: "UPI", label: "UPI", accent: "bg-blue-500" },
];

const NUMPAD = ["1","2","3","4","5","6","7","8","9",".","0","⌫"];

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
  const [showNewCategory, setShowNewCategory] = useState(false);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    if (type === "UPI") setPaymentMethod("UPI");
    else if (paymentMethod === "UPI") setPaymentMethod("CASH");
  }, [type]);

  const handleNumberClick = (val: string) => {
    if (val === "⌫") return setAmount((a) => a.slice(0, -1));
    if (val === "." && amount.includes(".")) return;
    if (amount.length >= 10) return;
    setAmount((a) => a + val);
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return toast.error("Enter a valid amount");
    setSaving(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount, categoryId, description, date, paymentMethod, upiId }),
      });
      if (!res.ok) throw new Error();
      toast.success("Saved!");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleCategoryCreated = (c: Category) => {
    setCategories((prev) => [...prev, c]);
    setCategoryId(c.id);
    setShowNewCategory(false);
  };

  const activeType = TYPES.find((t) => t.value === type)!;

  return (
    <div className="flex flex-col h-full bg-white">

      {/* ── Type selector ── */}
      <div className="flex gap-2 px-4 pt-5 pb-3">
        {TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setType(t.value)}
            className={cn(
              "flex-1 py-2 rounded-full text-xs font-bold transition-all",
              type === t.value ? `${t.accent} text-white` : "bg-gray-100 text-gray-400"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Amount ── */}
      <div className="text-center py-3 px-4">
        <p className="text-xs text-gray-400 mb-1">{activeType.label}</p>
        <div className="flex items-center justify-center gap-1">
          <span className="text-2xl text-gray-300 font-light">₹</span>
          <span className={cn("text-5xl font-bold tabular-nums", amount ? "text-gray-900" : "text-gray-300")}>
            {amount || "0"}
          </span>
        </div>
      </div>

      {/* ── Category horizontal scroll ── */}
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

      {/* ── Payment / UPI ── */}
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

      {/* ── Note + Date row ── */}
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

      {/* ── Numpad ── */}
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

      {/* ── Save ── */}
      <div className="px-4 pb-4">
        <button
          onClick={handleSubmit}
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
          ) : `Save ${activeType.label}`}
        </button>
      </div>

      {showNewCategory && (
        <NewCategoryModal
          onClose={() => setShowNewCategory(false)}
          onCreated={handleCategoryCreated}
        />
      )}

    </div>
  );
}
