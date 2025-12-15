"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, Package, Calendar, CreditCard, Home, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Confetti from "react-confetti";

export default function OrderSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber");

  const [mounted, setMounted] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  // Handle mounted state
  useEffect(() => {
    setMounted(true);

    // Set window size after component mounts
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    // Update window size on resize
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Redirect if no order number
  useEffect(() => {
    if (mounted && !orderNumber) {
      console.log("No order number, redirecting to menu...");
      router.replace("/menu");
    }
  }, [mounted, orderNumber, router]);

  // Don't render until mounted
  if (!mounted) {
    return null;
  }

  // Don't render if no order number
  if (!orderNumber) {
    return null;
  }

  return (
    <>
      <Navbar />
      <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={500} gravity={0.3} />

      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Success Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center mb-6">
              <div className="mb-6">
                <CheckCircle className="w-24 h-24 text-green-500 mx-auto animate-bounce" />
              </div>

              <h1 className="text-3xl font-bold text-gray-800 mb-3">Pesanan Berhasil Dibuat! 🎉</h1>

              <p className="text-gray-600 mb-6">Terima kasih atas pesanan Anda. Kami akan segera memproses pesanan Anda.</p>

              {/* Order Number */}
              <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600 mb-1">Nomor Pesanan:</p>
                <p className="text-2xl font-bold text-orange-600 font-mono">{orderNumber}</p>
              </div>

              {/* Info Steps */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-blue-50 rounded-lg p-4">
                  <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-sm mb-1">Verifikasi</h3>
                  <p className="text-xs text-gray-600">Kami akan verifikasi pembayaran Anda</p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-sm mb-1">Persiapan</h3>
                  <p className="text-xs text-gray-600">Pesanan akan disiapkan sesuai jadwal</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-sm mb-1">Pengiriman</h3>
                  <p className="text-xs text-gray-600">Pesanan akan dikirim atau siap diambil</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/menu" className="flex-1 bg-orange-600 text-white py-3 px-6 rounded-lg hover:bg-orange-700 transition font-semibold flex items-center justify-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  Belanja Lagi
                </Link>

                <Link href="/" className="flex-1 bg-white border-2 border-gray-300 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-50 transition font-semibold flex items-center justify-center gap-2">
                  <Home className="w-5 h-5" />
                  Kembali ke Home
                </Link>
              </div>
            </div>

            {/* Additional Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-700">
                📱 Kami akan menghubungi Anda melalui WhatsApp untuk konfirmasi pesanan.
                <br />
                Simpan nomor pesanan Anda untuk referensi.
              </p>
              <a href="https://wa.me/6281277376605" target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-blue-600 hover:text-blue-700 font-semibold underline">
                Hubungi via WhatsApp: 0812-7737-6605
              </a>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
