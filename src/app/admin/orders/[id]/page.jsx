"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft, Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, MapPin, Calendar, CreditCard, FileText, Phone, User, Save, AlertCircle } from "lucide-react";

const STATUS_CONFIG = {
  pending: {
    label: "Menunggu Konfirmasi",
    color: "bg-yellow-100 text-yellow-800 border-yellow-300",
    icon: Clock,
  },
  confirmed: {
    label: "Dikonfirmasi",
    color: "bg-blue-100 text-blue-800 border-blue-300",
    icon: CheckCircle,
  },
  processing: {
    label: "Sedang Diproses",
    color: "bg-purple-100 text-purple-800 border-purple-300",
    icon: Package,
  },
  delivering: {
    label: "Sedang Dikirim",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: Truck,
  },
  ready: {
    label: "Siap Diambil",
    color: "bg-teal-100 text-teal-800 border-teal-300",
    icon: ShoppingBag,
  },
  completed: {
    label: "Selesai",
    color: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
  },
  cancelled: {
    label: "Dibatalkan",
    color: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
  },
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchOrderDetail();
    }
  }, [params.id]);

  const fetchOrderDetail = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (
            id,
            product_id,
            product_name,
            quantity,
            price,
            subtotal
          )
        `
        )
        .eq("id", params.id)
        .single();

      if (error) throw error;

      setOrder(data);
      setSelectedStatus(data.order_status);
    } catch (error) {
      console.error("Error fetching order:", error);
      router.push("/admin/orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (selectedStatus === order.order_status) {
      alert("Status tidak berubah!");
      return;
    }

    setUpdating(true);

    try {
      console.log("🔄 Updating order status...");
      console.log("Order ID:", params.id);
      console.log("Old Status:", order.order_status);
      console.log("New Status:", selectedStatus);

      // HAPUS .single() - HANYA BUTUH UPDATE BERHASIL
      const { error } = await supabase
        .from("orders")
        .update({
          order_status: selectedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.id);

      if (error) {
        console.error("❌ Supabase Error:", error);
        throw error;
      }

      console.log("✅ Update berhasil!");

      // UPDATE STATE LANGSUNG! (INI KUNCINYA)
      setOrder((prevOrder) => ({
        ...prevOrder,
        order_status: selectedStatus,
      }));

      alert("✅ Status pesanan berhasil diupdate!");
      setShowConfirm(false);

      console.log("✅ Status UI updated to:", selectedStatus);
    } catch (error) {
      console.error("❌ ERROR UPDATE STATUS:", error);
      alert("❌ Gagal update status: " + error.message);
    } finally {
      setUpdating(false);
    }
  };

  // FUNGSI DOWNLOAD PAYMENT PROOF - BARU!
  const handleDownloadPaymentProof = async () => {
    try {
      const response = await fetch(order.payment_proof_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Bukti-Pembayaran-${order.order_number}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading payment proof:", error);
      alert("Gagal mendownload bukti pembayaran");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getAvailableStatuses = () => {
    if (order.order_status === "cancelled") {
      return ["cancelled"];
    }

    if (order.delivery_method === "delivery") {
      return ["pending", "confirmed", "processing", "delivering", "completed", "cancelled"];
    } else {
      return ["pending", "confirmed", "processing", "ready", "completed", "cancelled"];
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Pesanan tidak ditemukan</p>
          <Link href="/admin/orders" className="text-orange-600 hover:underline mt-4 inline-block">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const StatusIcon = STATUS_CONFIG[order.order_status]?.icon || Clock;
  const statusConfig = STATUS_CONFIG[order.order_status] || STATUS_CONFIG.pending;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin/orders" className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 mb-3 font-semibold">
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Detail Pesanan</h1>
          <p className="text-gray-600">Nomor: {order.order_number}</p>
        </div>
      </header>

      {/* Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Order Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Current Status */}
                <div className={`border-2 rounded-lg p-6 ${statusConfig.color}`}>
                  <div className="flex items-center gap-4">
                    <StatusIcon className="w-8 h-8" />
                    <div>
                      <h2 className="text-xl font-bold">{statusConfig.label}</h2>
                      <p className="text-sm">Status saat ini</p>
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Informasi Customer
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Nama</p>
                      <p className="font-semibold text-gray-800">{order.customer_name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">No. Telepon</p>
                      <p className="font-semibold text-gray-800">{order.customer_phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-semibold text-gray-800">{order.customer_email}</p>
                    </div>
                  </div>
                </div>

                {/* Order Info */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4">Detail Pesanan</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-gray-600 mt-1" />
                      <div>
                        <p className="text-sm text-gray-600">Tanggal Pesan</p>
                        <p className="font-semibold">
                          {formatDate(order.created_at)} • {formatTime(order.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-gray-600 mt-1" />
                      <div>
                        <p className="text-sm text-gray-600">Jadwal {order.delivery_method === "delivery" ? "Pengiriman" : "Pickup"}</p>
                        <p className="font-semibold">
                          {formatDate(order.scheduled_date)} • {order.scheduled_time}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Package className="w-5 h-5 text-gray-600 mt-1" />
                      <div>
                        <p className="text-sm text-gray-600">Metode Pengiriman</p>
                        <p className="font-semibold capitalize">{order.delivery_method === "delivery" ? "Delivery" : "Pickup"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-gray-600 mt-1" />
                      <div>
                        <p className="text-sm text-gray-600">Metode Pembayaran</p>
                        <p className="font-semibold capitalize">{order.payment_method === "bank_transfer" ? "Transfer Bank BRI" : "DANA"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Address */}
                  {order.delivery_method === "delivery" && order.delivery_address && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-gray-600 mt-1" />
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Alamat Pengiriman</p>
                          <p className="text-gray-800">{order.delivery_address}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {order.notes && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-gray-600 mt-1" />
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Catatan Customer</p>
                          <p className="text-gray-800">{order.notes}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Proof - DIPERBAIKI */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Bukti Pembayaran
                  </h3>

                  {order.payment_proof_url ? (
                    <div className="space-y-4">
                      <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={order.payment_proof_url}
                          alt="Bukti Pembayaran"
                          className="w-full h-auto max-h-[500px] object-contain bg-gray-50"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/400x300?text=Gambar+Tidak+Dapat+Dimuat";
                          }}
                        />
                      </div>

                      <div className="flex gap-3">
                        <a href={order.payment_proof_url} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition text-center font-semibold">
                          🔍 Lihat Full Size
                        </a>
                        <button onClick={handleDownloadPaymentProof} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition font-semibold">
                          📥 Download
                        </button>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm text-gray-600">
                          <strong>Metode Pembayaran:</strong> {order.payment_method === "bank_transfer" ? "Transfer Bank BRI" : "DANA"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                      <p className="text-red-700 font-semibold">❌ Bukti pembayaran tidak tersedia</p>
                      <p className="text-sm text-red-600 mt-1">Customer belum upload bukti transfer</p>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4">Item Pesanan</h3>
                  <div className="space-y-4">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center pb-4 border-b last:border-0">
                        <div>
                          <p className="font-semibold text-gray-800">{item.product_name}</p>
                          <p className="text-sm text-gray-600">
                            {item.quantity}x • {formatCurrency(item.price)}
                          </p>
                        </div>
                        <p className="font-bold text-orange-600">{formatCurrency(item.subtotal)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4">Rincian Pembayaran</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(order.total_amount)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Biaya Pengiriman</span>
                      <span>{order.delivery_fee === 0 ? "Gratis" : formatCurrency(order.delivery_fee)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t">
                      <span>Total</span>
                      <span className="text-orange-600">{formatCurrency(order.grand_total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Update Status */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Update Status
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Pilih Status Baru</label>
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                        disabled={order.order_status === "cancelled" || order.order_status === "completed"}
                      >
                        {getAvailableStatuses().map((status) => (
                          <option key={status} value={status}>
                            {STATUS_CONFIG[status].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedStatus !== order.order_status && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-800">
                          <strong>Perubahan:</strong>
                          <br />
                          Dari: {STATUS_CONFIG[order.order_status].label}
                          <br />
                          Ke: {STATUS_CONFIG[selectedStatus].label}
                        </p>
                      </div>
                    )}

                    <button
                      onClick={() => setShowConfirm(true)}
                      disabled={selectedStatus === order.order_status || updating}
                      className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      {updating ? "Menyimpan..." : "Update Status"}
                    </button>

                    {/* Quick Actions */}
                    <div className="pt-4 border-t space-y-2">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Quick Actions:</p>
                      {order.order_status === "pending" && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedStatus("confirmed");
                              setTimeout(() => setShowConfirm(true), 100);
                            }}
                            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition text-sm font-semibold"
                          >
                            ✓ Konfirmasi Pesanan
                          </button>
                          <button
                            onClick={() => {
                              setSelectedStatus("cancelled");
                              setTimeout(() => setShowConfirm(true), 100);
                            }}
                            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-sm font-semibold"
                          >
                            ✕ Tolak Pesanan
                          </button>
                        </>
                      )}
                    </div>

                    {/* WhatsApp Contact */}
                    {order.customer_phone && (
                      <div className="pt-4 border-t">
                        <a
                          href={`https://wa.me/${order.customer_phone.replace(/\D/g, "")}?text=Halo ${order.customer_name}, terkait pesanan Anda ${order.order_number}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold flex items-center justify-center gap-2"
                        >
                          <Phone className="w-5 h-5" />
                          Hubungi Customer
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Konfirmasi Update Status</h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin mengubah status pesanan dari <strong>{STATUS_CONFIG[order.order_status].label}</strong> menjadi <strong>{STATUS_CONFIG[selectedStatus].label}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)} disabled={updating} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold disabled:opacity-50">
                Batal
              </button>
              <button onClick={handleUpdateStatus} disabled={updating} className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50">
                {updating ? "Menyimpan..." : "Ya, Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
