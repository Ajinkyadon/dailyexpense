import { auth, signOut } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Profile</h1>

      {/* User card */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-5 text-white flex items-center gap-4 shadow-lg shadow-indigo-200">
        {user?.image ? (
          <Image src={user.image} alt="avatar" width={56} height={56} className="rounded-2xl" />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl">
            {user?.name?.[0] || "?"}
          </div>
        )}
        <div>
          <p className="font-bold text-lg">{user?.name}</p>
          <p className="text-indigo-200 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* Menu items */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        {[
          { icon: "📊", label: "Monthly Reports", desc: "View detailed analytics", href: null },
          { icon: "🔔", label: "Notifications", desc: "Manage alerts", href: null },
          { icon: "🔒", label: "Privacy", desc: "Data & security", href: null },
        ].map((item) => (
          <button key={item.label} className="w-full flex items-center gap-4 px-4 py-4 text-left active:bg-gray-50">
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{item.label}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
            <span className="text-gray-300">›</span>
          </button>
        ))}
        <Link href="/trash" className="w-full flex items-center gap-4 px-4 py-4 active:bg-gray-50">
          <span className="text-2xl">🗑️</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">Trash</p>
            <p className="text-xs text-gray-400">View & restore deleted transactions</p>
          </div>
          <span className="text-gray-300">›</span>
        </Link>
      </div>

      {/* Sign out */}
      <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
        <button
          type="submit"
          className="w-full py-4 rounded-2xl border-2 border-red-100 text-red-500 font-semibold text-sm active:bg-red-50 transition-colors"
        >
          Sign Out
        </button>
      </form>
    </div>
  );
}
