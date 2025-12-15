"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client"; // ✅ PERBAIKAN DI SINI

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: "📊",
    },
    {
      name: "Kelola Pesanan",
      href: "/admin/orders",
      icon: "📦",
    },
    {
      name: "Kelola Menu",
      href: "/admin/menu",
      icon: "🍰",
    },
    {
      name: "Laporan",
      href: "/admin/reports",
      icon: "📈",
    },
    
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-gradient-to-b from-orange-600 to-orange-700 text-white transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="p-4 border-b border-orange-500">
          <div className="flex items-center justify-between">
            {sidebarOpen ? <h1 className="text-xl font-bold">Heni Bakery</h1> : <span className="text-2xl">🍞</span>}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-white hover:bg-orange-500 p-1 rounded">
              {sidebarOpen ? "◀" : "▶"}
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center px-4 py-3 hover:bg-orange-500 transition ${isActive ? "bg-orange-800 border-l-4 border-white" : ""}`}>
                <span className="text-2xl">{item.icon}</span>
                {sidebarOpen && <span className="ml-3 font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        {sidebarOpen && user && (
          <div className="p-4 border-t border-orange-500">
            <p className="text-sm opacity-80">Logged in as</p>
            <p className="font-semibold truncate">{user.email}</p>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-2xl font-semibold text-gray-800">Admin Dashboard</h2>
            <div className="flex items-center gap-4">
              <Link href="/" className="text-sm text-gray-600 hover:text-orange-600">
                🏠 Ke Website
              </Link>
              <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">{children}</main>
      </div>
    </div>
  );
}
