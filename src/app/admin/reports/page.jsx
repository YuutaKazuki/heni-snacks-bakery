"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ReportsPage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    averageOrderValue: 0,
    topProducts: [],
    recentOrders: [],
    revenueByMonth: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("all"); // all, today, week, month
  const supabase = createClient();

  useEffect(() => {
    fetchReports();
  }, [selectedPeriod]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Fetch all orders
      const { data: allOrders, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching orders:", error);
        return;
      }

      if (!allOrders || allOrders.length === 0) {
        setLoading(false);
        return;
      }

      // Detect columns
      const firstOrder = allOrders[0];
      const statusColumn = "order_status" in firstOrder ? "order_status" : "status";
      const priceColumn = "grand_total" in firstOrder ? "grand_total" : "total_amount" in firstOrder ? "total_amount" : "total";

      // Filter by period
      let filteredOrders = allOrders;
      if (selectedPeriod !== "all") {
        const now = new Date();
        let startDate;

        if (selectedPeriod === "today") {
          startDate = new Date(now.setHours(0, 0, 0, 0));
        } else if (selectedPeriod === "week") {
          startDate = new Date(now.setDate(now.getDate() - 7));
        } else if (selectedPeriod === "month") {
          startDate = new Date(now.setMonth(now.getMonth() - 1));
        }

        filteredOrders = allOrders.filter((order) => new Date(order.created_at) >= startDate);
      }

      // Calculate statistics
      const completed = filteredOrders.filter((o) => o[statusColumn] === "Selesai" || o[statusColumn] === "completed");
      const cancelled = filteredOrders.filter((o) => o[statusColumn] === "Dibatalkan" || o[statusColumn] === "cancelled");
      const pending = filteredOrders.filter((o) => o[statusColumn] === "Menunggu Konfirmasi" || o[statusColumn] === "pending");
      const processing = filteredOrders.filter((o) => o[statusColumn] === "Sedang Diproses" || o[statusColumn] === "processing");

      const totalRevenue = completed.reduce((sum, o) => sum + (parseFloat(o[priceColumn]) || 0), 0);
      const avgOrderValue = completed.length > 0 ? totalRevenue / completed.length : 0;

      // Get recent orders (last 10)
      const recentOrders = filteredOrders.slice(0, 10).map((order) => ({
        id: order.id,
        orderNumber: order.order_number,
        customerName: order.customer_name,
        total: order[priceColumn],
        status: order[statusColumn],
        date: new Date(order.created_at).toLocaleDateString("id-ID"),
      }));

      // Calculate revenue by month (last 6 months)
      const revenueByMonth = calculateMonthlyRevenue(allOrders, statusColumn, priceColumn);

      // Get top products (if order_items exist)
      const topProducts = await getTopProducts();

      setStats({
        totalRevenue,
        totalOrders: filteredOrders.length,
        completedOrders: completed.length,
        cancelledOrders: cancelled.length,
        pendingOrders: pending.length,
        processingOrders: processing.length,
        averageOrderValue: avgOrderValue,
        topProducts,
        recentOrders,
        revenueByMonth,
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlyRevenue = (orders, statusColumn, priceColumn) => {
    const months = {};
    const now = new Date();

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
      months[key] = 0;
    }

    // Sum revenue by month
    orders.forEach((order) => {
      if (order[statusColumn] === "Selesai" || order[statusColumn] === "completed") {
        const date = new Date(order.created_at);
        const key = date.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
        if (key in months) {
          months[key] += parseFloat(order[priceColumn]) || 0;
        }
      }
    });

    return Object.entries(months).map(([month, revenue]) => ({ month, revenue }));
  };

  const getTopProducts = async () => {
    try {
      // Try to fetch order items
      const { data: orderItems, error } = await supabase.from("order_items").select("product_name, quantity, price");

      if (error || !orderItems) return [];

      // Group by product
      const products = {};
      orderItems.forEach((item) => {
        if (!products[item.product_name]) {
          products[item.product_name] = {
            name: item.product_name,
            quantity: 0,
            revenue: 0,
          };
        }
        products[item.product_name].quantity += item.quantity;
        products[item.product_name].revenue += item.quantity * item.price;
      });

      // Sort by quantity and get top 5
      return Object.values(products)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    } catch {
      return [];
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Selesai: "bg-green-100 text-green-700",
      completed: "bg-green-100 text-green-700",
      "Menunggu Konfirmasi": "bg-yellow-100 text-yellow-700",
      pending: "bg-yellow-100 text-yellow-700",
      "Sedang Diproses": "bg-blue-100 text-blue-700",
      processing: "bg-blue-100 text-blue-700",
      Dibatalkan: "bg-red-100 text-red-700",
      cancelled: "bg-red-100 text-red-700",
    };
    return badges[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat laporan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Laporan Penjualan</h1>
          <p className="text-gray-600 mt-1">Analisis performa bisnis Anda</p>
        </div>

        {/* Period Filter */}
        <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
          <option value="all">Semua Waktu</option>
          <option value="today">Hari Ini</option>
          <option value="week">7 Hari Terakhir</option>
          <option value="month">30 Hari Terakhir</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Pendapatan</p>
              <h3 className="text-2xl font-bold mt-1">Rp {stats.totalRevenue.toLocaleString("id-ID")}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <span className="text-3xl">💰</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Pesanan</p>
              <h3 className="text-2xl font-bold mt-1">{stats.totalOrders}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <span className="text-3xl">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Rata-rata Order</p>
              <h3 className="text-2xl font-bold mt-1">Rp {Math.round(stats.averageOrderValue).toLocaleString("id-ID")}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <span className="text-3xl">📊</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Pesanan Selesai</p>
              <h3 className="text-2xl font-bold mt-1">{stats.completedOrders}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <span className="text-3xl">✅</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Status Pesanan</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-yellow-600 text-sm font-medium">Menunggu</p>
            <p className="text-3xl font-bold text-yellow-700 mt-2">{stats.pendingOrders}</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-blue-600 text-sm font-medium">Diproses</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">{stats.processingOrders}</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-green-600 text-sm font-medium">Selesai</p>
            <p className="text-3xl font-bold text-green-700 mt-2">{stats.completedOrders}</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <p className="text-red-600 text-sm font-medium">Dibatalkan</p>
            <p className="text-3xl font-bold text-red-700 mt-2">{stats.cancelledOrders}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Month */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Pendapatan 6 Bulan Terakhir</h2>
          <div className="space-y-3">
            {stats.revenueByMonth.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">{item.month}</span>
                <div className="flex items-center gap-3 flex-1 mx-4">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min((item.revenue / Math.max(...stats.revenueByMonth.map((m) => m.revenue))) * 100, 100)}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-gray-800 font-semibold min-w-[100px] text-right">Rp {item.revenue.toLocaleString("id-ID")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        {stats.topProducts.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Produk Terlaris</h2>
            <div className="space-y-3">
              {stats.topProducts.map((product, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="bg-orange-100 text-orange-600 font-bold w-8 h-8 rounded-full flex items-center justify-center">{index + 1}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-600">Terjual: {product.quantity} unit</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-orange-600">Rp {product.revenue.toLocaleString("id-ID")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Pesanan Terbaru</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 text-gray-600 font-semibold">No. Pesanan</th>
                <th className="text-left py-3 px-4 text-gray-600 font-semibold">Customer</th>
                <th className="text-left py-3 px-4 text-gray-600 font-semibold">Tanggal</th>
                <th className="text-left py-3 px-4 text-gray-600 font-semibold">Total</th>
                <th className="text-left py-3 px-4 text-gray-600 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-sm text-orange-600">{order.orderNumber}</td>
                  <td className="py-3 px-4 text-gray-800">{order.customerName}</td>
                  <td className="py-3 px-4 text-gray-600">{order.date}</td>
                  <td className="py-3 px-4 font-semibold text-gray-800">Rp {parseFloat(order.total).toLocaleString("id-ID")}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>{order.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Back to Dashboard */}
      <div className="flex justify-center">
        <Link href="/admin" className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-semibold">
          ← Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
