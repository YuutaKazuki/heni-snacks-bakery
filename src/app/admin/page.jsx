"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalMenu: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // 1. Fetch total orders
        const { count: ordersCount } = await supabase.from("orders").select("*", { count: "exact", head: true });

        console.log("✅ Total orders:", ordersCount);

        // 2. Fetch total menu items - coba berbagai nama tabel
        let menuCount = 0;
        const possibleMenuTables = ["products", "menu_items", "menu", "items"];

        for (const tableName of possibleMenuTables) {
          const { count, error } = await supabase.from(tableName).select("*", { count: "exact", head: true });

          if (!error && count !== null) {
            menuCount = count;
            console.log(`✅ Found menu table: ${tableName}, count: ${menuCount}`);
            break;
          }
        }

        // 3. Fetch ALL orders untuk analyze
        const { data: allOrders, error: ordersError } = await supabase.from("orders").select("*");

        if (ordersError) {
          console.error("❌ Error fetching orders:", ordersError);
        } else if (allOrders && allOrders.length > 0) {
          console.log("✅ Total orders fetched:", allOrders.length);
          console.log("✅ Sample order:", JSON.stringify(allOrders[0], null, 2));

          // Detect kolom status
          const firstOrder = allOrders[0];
          const statusColumn = "order_status" in firstOrder ? "order_status" : "status" in firstOrder ? "status" : null;

          console.log(`✅ Using status column: "${statusColumn}"`);

          // Count pending orders (Menunggu Konfirmasi)
          const pendingOrders = allOrders.filter((order) => {
            const status = order[statusColumn];
            return status === "Menunggu Konfirmasi" || status === "pending" || status === "Menunggu";
          });
          const pendingCount = pendingOrders.length;
          console.log("✅ Pending orders:", pendingCount);

          // Detect kolom harga
          const possiblePriceColumns = ["grand_total", "total_amount", "total_price", "total", "price"];
          let priceColumn = null;

          for (const col of possiblePriceColumns) {
            if (col in firstOrder && firstOrder[col] !== null) {
              priceColumn = col;
              console.log(`✅ Found price column: "${priceColumn}" = ${firstOrder[col]}`);
              break;
            }
          }

          // Calculate revenue dari orders "Selesai"
          let revenue = 0;
          if (priceColumn && statusColumn) {
            const completedOrders = allOrders.filter((order) => {
              const status = order[statusColumn];
              return status === "Selesai" || status === "completed" || status === "selesai";
            });

            revenue = completedOrders.reduce((sum, order) => {
              return sum + (parseFloat(order[priceColumn]) || 0);
            }, 0);

            console.log(`✅ Completed orders: ${completedOrders.length}`);
            console.log(`✅ Total revenue: Rp ${revenue.toLocaleString("id-ID")}`);
          } else {
            console.warn("⚠️ Price or status column not found");
          }

          setStats({
            totalOrders: ordersCount || 0,
            totalMenu: menuCount,
            totalRevenue: revenue,
            pendingOrders: pendingCount,
          });
        } else {
          console.warn("⚠️ No orders found in database");
          setStats({
            totalOrders: ordersCount || 0,
            totalMenu: menuCount,
            totalRevenue: 0,
            pendingOrders: 0,
          });
        }
      } catch (error) {
        console.error("❌ Unexpected error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Pesanan",
      value: loading ? "..." : stats.totalOrders,
      icon: "📦",
      color: "bg-blue-500",
      link: "/admin/orders",
    },
    {
      title: "Menu Tersedia",
      value: loading ? "..." : stats.totalMenu,
      icon: "🍰",
      color: "bg-green-500",
      link: "/admin/menu",
    },
    {
      title: "Pesanan Pending",
      value: loading ? "..." : stats.pendingOrders,
      icon: "⏳",
      color: "bg-yellow-500",
      link: "/admin/orders",
    },
    {
      title: "Total Pendapatan",
      value: loading ? "..." : `Rp ${stats.totalRevenue.toLocaleString("id-ID")}`,
      icon: "💰",
      color: "bg-purple-500",
      link: "/admin/reports",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Selamat Datang di Dashboard Admin</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <Link key={card.title} href={card.link} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group">
            <div className="flex items-center justify-between mb-4">
              <div className={`${card.color} text-white text-3xl w-14 h-14 rounded-lg flex items-center justify-center`}>{card.icon}</div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
            <p className="text-2xl font-bold text-gray-800 group-hover:text-orange-600 transition">{card.value}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/admin/orders" className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition">
            <span className="text-3xl">📦</span>
            <div>
              <h3 className="font-semibold text-gray-800">Lihat Pesanan</h3>
              <p className="text-sm text-gray-600">Kelola pesanan customer</p>
            </div>
          </Link>

          <Link href="/admin/menu" className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition">
            <span className="text-3xl">🍰</span>
            <div>
              <h3 className="font-semibold text-gray-800">Kelola Menu</h3>
              <p className="text-sm text-gray-600">Tambah/edit menu bakery</p>
            </div>
          </Link>

          <Link href="/admin/reports" className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition">
            <span className="text-3xl">📈</span>
            <div>
              <h3 className="font-semibold text-gray-800">Lihat Laporan</h3>
              <p className="text-sm text-gray-600">Analisis penjualan</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
