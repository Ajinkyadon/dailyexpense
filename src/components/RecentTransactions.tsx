"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  date: string;
  category: { name: string; icon: string } | null;
}

export default function RecentTransactions({ month, year }: { month: number; year: number }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetch(`/api/transactions?month=${month}&year=${year}&limit=10`)
      .then((r) => r.json())
      .then(setTransactions);
  }, [month, year]);

  if (transactions.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-gray-700">Recent</h2>
        <Link href="/history" className="text-xs text-indigo-600 font-medium">View all</Link>
      </div>
      <div className="divide-y divide-gray-50">
        {transactions.map((t) => (
          <div key={t.id} className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
              {t.category?.icon || (t.type === "INCOME" ? "💰" : "💸")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {t.description || t.category?.name || t.type}
              </p>
              <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
            </div>
            <span className={`text-sm font-bold ${t.type === "INCOME" ? "text-green-600" : "text-gray-800"}`}>
              {t.type === "INCOME" ? "+" : "-"}{formatCurrency(t.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
