"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import RecentTransactions from "@/components/RecentTransactions";

interface Summary {
  totalIncome: number;
  totalExpense: number;
  totalUpi: number;
  balance: number;
  dailySpend: { day: number; amount: number }[];
  categoryBreakdown: { name: string; icon: string; color: string; amount: number }[];
}

export default function DashboardPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/summary?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then((data) => { setSummary(data); setLoading(false); });
  }, [month, year]);

  const monthName = new Date(year, month - 1).toLocaleString("default", { month: "long", year: "numeric" });

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setMonth(1); setYear(year + 1); }
    else setMonth(month + 1);
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">Overview</p>
          <h1 className="text-xl font-bold text-gray-900">SpendWise</h1>
        </div>
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
          <button onClick={prevMonth} className="text-gray-500 w-5 text-center">‹</button>
          <span className="text-xs font-semibold text-gray-700 w-28 text-center">{monthName}</span>
          <button onClick={nextMonth} className="text-gray-500 w-5 text-center">›</button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-24 bg-gray-100 rounded-2xl" />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-2xl" />)}
          </div>
        </div>
      ) : summary ? (
        <>
          {/* Balance card */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-5 text-white shadow-lg shadow-indigo-200">
            <p className="text-indigo-200 text-sm">Net Balance</p>
            <p className="text-4xl font-bold mt-1">{formatCurrency(summary.balance)}</p>
            <p className="text-indigo-200 text-xs mt-2">{monthName}</p>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <SummaryCard label="Income" amount={summary.totalIncome} color="green" icon="💰" />
            <SummaryCard label="Expense" amount={summary.totalExpense} color="red" icon="💸" />
            <SummaryCard label="UPI Spend" amount={summary.totalUpi} color="blue" icon="📱" />
          </div>

          {/* Daily spend bar chart */}
          {summary.dailySpend.some((d) => d.amount > 0) && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Daily Spend</h2>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={summary.dailySpend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(v) => [formatCurrency(v as number), "Spend"]}
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category pie chart */}
          {summary.categoryBreakdown.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">By Category</h2>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={summary.categoryBreakdown} dataKey="amount" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={40}>
                    {summary.categoryBreakdown.map((c, i) => (
                      <Cell key={i} fill={c.color} />
                    ))}
                  </Pie>
                  <Legend formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
                  <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ borderRadius: "12px", border: "none" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <RecentTransactions month={month} year={year} />
        </>
      ) : null}
    </div>
  );
}

function SummaryCard({ label, amount, color, icon }: { label: string; amount: number; color: string; icon: string }) {
  const colors = {
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <div className={`rounded-2xl p-3 ${colors[color as keyof typeof colors]}`}>
      <span className="text-xl">{icon}</span>
      <p className="text-[10px] font-medium mt-1 opacity-70">{label}</p>
      <p className="text-sm font-bold">{formatCurrency(amount)}</p>
    </div>
  );
}
