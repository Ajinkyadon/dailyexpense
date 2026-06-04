"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/history", icon: "📋", label: "History" },
  { href: "/add", icon: "➕", label: "Add", fab: true },
  { href: "/profile", icon: "👤", label: "Profile" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-2 pb-safe z-50 shadow-lg">
      <div className="flex items-end justify-around py-2">
        {tabs.map((tab) =>
          tab.fab ? (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative -top-5 flex flex-col items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 active:scale-95 transition-transform"
            >
              <span className="text-2xl text-white">+</span>
            </Link>
          ) : (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-colors",
                pathname === tab.href ? "text-indigo-600" : "text-gray-400"
              )}
            >
              <span className="text-2xl">{tab.icon}</span>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          )
        )}
      </div>
    </nav>
  );
}
