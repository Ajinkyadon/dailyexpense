"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const leftTabs = [
  { href: "/dashboard", label: "Home", icon: (active: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "#4f46e5" : "none"} stroke={active ? "#4f46e5" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  )},
  { href: "/history", label: "History", icon: (active: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#4f46e5" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </svg>
  )},
];

const rightTabs = [
  { href: "/dashboard", label: "Stats", icon: (active: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#4f46e5" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="12" width="4" height="9" rx="1" />
      <rect x="10" y="7" width="4" height="14" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </svg>
  )},
  { href: "/profile", label: "Profile", icon: (active: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#4f46e5" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )},
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50">
      {/* FAB */}
      <div className="absolute -top-7 left-1/2 -translate-x-1/2">
        <Link
          href="/add"
          className="flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-full shadow-xl shadow-indigo-300 active:scale-95 transition-transform"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </Link>
      </div>

      {/* Bar */}
      <div className="bg-white border-t border-gray-100 shadow-lg px-2 pb-safe">
        <div className="flex items-center">
          <div className="flex flex-1 justify-around">
            {leftTabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link key={tab.href + tab.label} href={tab.href} className="flex flex-col items-center gap-1 px-4 py-3">
                  {tab.icon(active)}
                  <span className={cn("text-[10px] font-medium", active ? "text-indigo-600" : "text-gray-400")}>{tab.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="w-16" />

          <div className="flex flex-1 justify-around">
            {rightTabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link key={tab.href + tab.label} href={tab.href} className="flex flex-col items-center gap-1 px-4 py-3">
                  {tab.icon(active)}
                  <span className={cn("text-[10px] font-medium", active ? "text-indigo-600" : "text-gray-400")}>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
