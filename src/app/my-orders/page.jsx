"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, Search } from "lucide-react";
import Link from "next/link";

const STATUS_CONFIG = {
  pending: {
    label: "Menunggu Konfirmasi",
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  },
  confirmed: {
    label: "Dikonfirmasi",
    color: "bg-blue-100 text-blue-800",
    icon: CheckCircle,
  },
  processing: {
    label: "Sedang Diproses",
    color: "bg-purple-100 text-purple-800",
    icon: Package,
  },
  delivering: {
    label: "Sedang Dikirim",
    color: "bg-indigo-100 text-indigo-800",
    icon: Truck,
  },
  ready: {
    label: "Siap Diambil",
    color: "bg-teal-100 text-teal-800",
    icon: ShoppingBag,
  },
  completed: {
    label: "Selesai",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Dibatalkan",
    color: "bg-red-100 text-red-800",
    icon: XCircle,
  },
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (
            id,
            product_name,
            quantity,
            price,
            subtotal
          )
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.order_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.order_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Riwayat Pesanan</h1>
            <p className="text-xl">Lacak status pesanan Anda di sini 📦</p>
          </div>
        </section>

        {/* Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {/* Search & Filter */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Cari nomor pesanan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </div>

                {/* Status Filter */}
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600">
                  <option value="all">Semua Status</option>
                  <option value="pending">Menunggu Konfirmasi</option>
                  <option value="confirmed">Dikonfirmasi</option>
                  <option value="processing">Sedang Diproses</option>
                  <option value="delivering">Sedang Dikirim</option>
                  <option value="ready">Siap Diambil</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
            </div>

            {/* Orders List */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Memuat pesanan...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Pesanan</h3>
                <p className="text-gray-600 mb-6">Mulai pesan produk favorit Anda sekarang!</p>
                <Link href="/menu" className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-semibold">
                  Lihat Menu
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const StatusIcon = STATUS_CONFIG[order.order_status]?.icon || Package;
                  const statusConfig = STATUS_CONFIG[order.order_status] || STATUS_CONFIG.pending;

                  return (
                    <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                      {/* Order Header */}
                      <div className="bg-gray-50 px-6 py-4 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div>
                          <p className="text-sm text-gray-600">Nomor Pesanan</p>
                          <p className="font-mono font-bold text-orange-600">{order.order_number}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusIcon className="w-5 h-5" />
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusConfig.color}`}>{statusConfig.label}</span>
                        </div>
                      </div>

                      {/* Order Body */}
                      <div className="p-6">
                        {/* Order Items */}
                        <div className="mb-4">
                          <h4 className="font-semibold mb-3">Item Pesanan:</h4>
                          <div className="space-y-2">
                            {order.order_items.map((item) => (
                              <div key={item.id} className="flex justify-between text-sm">
                                <span className="text-gray-700">
                                  {item.quantity}x {item.product_name}
                                </span>
                                <span className="font-semibold">{formatCurrency(item.subtotal)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Order Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                          <div>
                            <p className="text-gray-600">Metode Pengiriman:</p>
                            <p className="font-semibold capitalize">{order.delivery_method === "delivery" ? "Delivery" : "Pickup"}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Tanggal Pesan:</p>
                            <p className="font-semibold">{formatDate(order.created_at)}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Jadwal {order.delivery_method === "delivery" ? "Pengiriman" : "Pickup"}:</p>
                            <p className="font-semibold">
                              {formatDate(order.scheduled_date)} • {order.scheduled_time}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Total Pembayaran:</p>
                            <p className="font-bold text-orange-600 text-lg">{formatCurrency(order.grand_total)}</p>
                          </div>
                        </div>

                        {/* Delivery Address */}
                        {order.delivery_method === "delivery" && order.delivery_address && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-4">
                            <p className="text-sm text-gray-600 mb-1">Alamat Pengiriman:</p>
                            <p className="text-sm">{order.delivery_address}</p>
                          </div>
                        )}

                        {/* Notes */}
                        {order.notes && (
                          <div className="bg-blue-50 rounded-lg p-3 mb-4">
                            <p className="text-sm text-gray-600 mb-1">Catatan:</p>
                            <p className="text-sm">{order.notes}</p>
                          </div>
                        )}

                        {/* Action Button */}
                        <div className="flex gap-3">
                          <Link href={`/my-orders/${order.id}`} className="flex-1 bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition font-semibold text-center">
                            Lihat Detail
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
