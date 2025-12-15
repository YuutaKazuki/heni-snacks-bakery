import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">Heni Snacks & Bakery</h1>
            <p className="text-xl md:text-2xl mb-8">Snacks & Roti Segar Setiap Hari 🥐🍞</p>
            <Link href="/menu" className="inline-block bg-white text-orange-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition shadow-lg">
              Lihat Menu Kami
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">🍰</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Produk Segar</h3>
                <p className="text-gray-600">Dipanggang fresh setiap hari dengan bahan berkualitas</p>
              </div>
              <div className="text-center p-6">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">🚚</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Gratis Antar</h3>
                <p className="text-gray-600">Layanan antar untuk wilayah Medan dan sekitarnya</p>
              </div>
              <div className="text-center p-6">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">💳</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Pembayaran Mudah</h3>
                <p className="text-gray-600">Transfer bank atau DANA, praktis dan aman</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-orange-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Siap Memesan?</h2>
            <p className="text-lg text-gray-700 mb-8">Pesan sekarang dan nikmati kelezatan snacks & roti kami!</p>
            <Link href="/menu" className="inline-block bg-orange-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-orange-700 transition">
              Mulai Belanja
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
