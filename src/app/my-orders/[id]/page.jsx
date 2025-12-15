"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { ArrowLeft, Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, MapPin, Calendar, CreditCard, FileText } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const STATUS_CONFIG = {
  pending: {
    label: "Menunggu Konfirmasi",
    color: "bg-yellow-100 text-yellow-800 border-yellow-300",
    icon: Clock,
    description: "Pesanan Anda sedang menunggu konfirmasi dari admin",
  },
  confirmed: {
    label: "Dikonfirmasi",
    color: "bg-blue-100 text-blue-800 border-blue-300",
    icon: CheckCircle,
    description: "Pesanan telah dikonfirmasi dan akan segera diproses",
  },
  processing: {
    label: "Sedang Diproses",
    color: "bg-purple-100 text-purple-800 border-purple-300",
    icon: Package,
    description: "Pesanan sedang dalam proses pembuatan",
  },
  delivering: {
    label: "Sedang Dikirim",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300",
    icon: Truck,
    description: "Pesanan dalam perjalanan menuju alamat Anda",
  },
  ready: {
    label: "Siap Diambil",
    color: "bg-teal-100 text-teal-800 border-teal-300",
    icon: ShoppingBag,
    description: "Pesanan sudah siap diambil di toko",
  },
  completed: {
    label: "Selesai",
    color: "bg-green-100 text-green-800 border-green-300",
    icon: CheckCircle,
    description: "Pesanan telah selesai",
  },
  cancelled: {
    label: "Dibatalkan",
    color: "bg-red-100 text-red-800 border-red-300",
    icon: XCircle,
    description: "Pesanan telah dibatalkan",
  },
};

const TIMELINE_STEPS = {
  delivery: ["pending", "confirmed", "processing", "delivering", "completed"],
  pickup: ["pending", "confirmed", "processing", "ready", "completed"],
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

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
    } catch (error) {
      console.error("Error fetching order:", error);
      router.push("/my-orders");
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat detail pesanan...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Pesanan tidak ditemukan</p>
            <Link href="/my-orders" className="text-orange-600 hover:underline mt-4 inline-block">
              Kembali ke Riwayat Pesanan
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const StatusIcon = STATUS_CONFIG[order.order_status]?.icon || Clock;
  const statusConfig = STATUS_CONFIG[order.order_status] || STATUS_CONFIG.pending;
  const timelineSteps = TIMELINE_STEPS[order.delivery_method] || TIMELINE_STEPS.pickup;
  const currentStepIndex = timelineSteps.indexOf(order.order_status);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-12">
          <div className="container mx-auto px-4">
            <Link href="/my-orders" className="inline-flex items-center gap-2 text-white hover:text-gray-100 mb-4 transition">
              <ArrowLeft className="w-5 h-5" />
              Kembali ke Riwayat Pesanan
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Detail Pesanan</h1>
            <p className="text-xl">Nomor: {order.order_number}</p>
          </div>
        </section>

        {/* Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              {/* Status Card */}
              <div className={`border-2 rounded-lg p-6 mb-6 ${statusConfig.color}`}>
                <div className="flex items-center gap-4 mb-3">
                  <StatusIcon className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold">{statusConfig.label}</h2>
                    <p className="text-sm">{statusConfig.description}</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              {order.order_status !== "cancelled" && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h3 className="font-bold text-lg mb-6">Status Pengiriman</h3>
                  <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                    <div
                      className="absolute left-6 top-0 w-0.5 bg-orange-600 transition-all duration-500"
                      style={{
                        height: `${(currentStepIndex / (timelineSteps.length - 1)) * 100}%`,
                      }}
                    ></div>

                    {/* Timeline Steps */}
                    <div className="space-y-8">
                      {timelineSteps.map((step, index) => {
                        const StepIcon = STATUS_CONFIG[step].icon;
                        const isCompleted = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;

                        return (
                          <div key={step} className="relative flex items-start gap-4">
                            {/* Circle */}
                            <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all ${isCompleted ? "bg-orange-600 border-orange-600" : "bg-white border-gray-300"}`}>
                              <StepIcon className={`w-6 h-6 ${isCompleted ? "text-white" : "text-gray-400"}`} />
                            </div>

                            {/* Content */}
                            <div className="flex-1 pt-2">
                              <h4 className={`font-semibold ${isCompleted ? "text-gray-900" : "text-gray-400"}`}>{STATUS_CONFIG[step].label}</h4>
                              {isCurrent && <p className="text-sm text-gray-600 mt-1">{STATUS_CONFIG[step].description}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Order Info */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="font-bold text-lg mb-4">Informasi Pesanan</h3>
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
                        <p className="text-sm text-gray-600 mb-1">Catatan</p>
                        <p className="text-gray-800">{order.notes}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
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

              {/* WhatsApp Contact */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 text-center">
                <p className="text-sm text-gray-700 mb-3">
                  📱 Ada pertanyaan tentang pesanan Anda?
                  <br />
                  Hubungi kami melalui WhatsApp
                </p>
                <a
                  href={`https://wa.me/6281277376605?text=Halo, saya ingin bertanya tentang pesanan ${order.order_number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
