"use client";

import Link from "next/link";

export default function TentangPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-orange-500 to-orange-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4 animate-fade-in">Tentang Heni Snacks & Bakery</h1>
          <p className="text-xl text-orange-100 max-w-2xl mx-auto">Menyajikan kelezatan roti dan kue berkualitas sejak 2020</p>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 0L60 10C120 20 240 40 360 46.7C480 53 600 47 720 43.3C840 40 960 40 1080 46.7C1200 53 1320 67 1380 73.3L1440 80V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-800 mb-6">Cerita Kami 📖</h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-4">
              <strong>Heni Snacks & Bakery</strong> didirikan pada tahun 2020 dengan visi sederhana: membawa kehangatan dan kelezatan ke setiap rumah melalui roti dan kue berkualitas tinggi.
            </p>
            <p className="text-gray-600 text-lg leading-relaxed mb-4">Berawal dari dapur rumah, kami kini telah melayani ribuan pelanggan setia dengan produk-produk yang dibuat dengan cinta dan bahan-bahan pilihan terbaik.</p>
            <p className="text-gray-600 text-lg leading-relaxed">Setiap produk kami adalah hasil dari dedikasi tim yang berpengalaman dan passionate dalam dunia bakery.</p>
          </div>
          <div className="relative">
            <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl p-8 shadow-2xl transform hover:scale-105 transition duration-300">
              <div className="text-white text-center">
                <div className="text-7xl mb-4">🍰</div>
                <h3 className="text-3xl font-bold mb-2">5+ Tahun</h3>
                <p className="text-orange-100">Pengalaman di Industri Bakery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-orange-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Nilai-Nilai Kami 🌟</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Value 1 */}
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-2">
              <div className="text-5xl mb-4 text-center">🥖</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3 text-center">Kualitas Premium</h3>
              <p className="text-gray-600 text-center leading-relaxed">Kami hanya menggunakan bahan-bahan pilihan terbaik untuk memastikan setiap gigitan memberikan kepuasan maksimal.</p>
            </div>

            {/* Value 2 */}
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-2">
              <div className="text-5xl mb-4 text-center">❤️</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3 text-center">Dibuat dengan Cinta</h3>
              <p className="text-gray-600 text-center leading-relaxed">Setiap produk kami dibuat dengan penuh perhatian dan kasih sayang, seperti membuat untuk keluarga sendiri.</p>
            </div>

            {/* Value 3 */}
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-2xl transition transform hover:-translate-y-2">
              <div className="text-5xl mb-4 text-center">🚀</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3 text-center">Inovasi Berkelanjutan</h3>
              <p className="text-gray-600 text-center leading-relaxed">Kami terus berinovasi menciptakan produk-produk baru yang sesuai dengan selera pelanggan modern.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Pencapaian Kami 🏆</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">5000+</div>
              <p className="text-orange-100 text-lg">Pelanggan Puas</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">50+</div>
              <p className="text-orange-100 text-lg">Varian Produk</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">100%</div>
              <p className="text-orange-100 text-lg">Bahan Berkualitas</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">24/7</div>
              <p className="text-orange-100 text-lg">Layanan Online</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Tim Kami 👥</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Team Member 1 */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition">
            <div className="bg-gradient-to-br from-orange-400 to-orange-500 h-48 flex items-center justify-center">
              <div className="text-8xl">👨‍🍳</div>
            </div>
            <div className="p-6 text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Chef Heni</h3>
              <p className="text-orange-600 font-semibold mb-3">Founder & Head Baker</p>
              <p className="text-gray-600">15 tahun pengalaman di dunia bakery internasional</p>
            </div>
          </div>

          {/* Team Member 2 */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition">
            <div className="bg-gradient-to-br from-orange-400 to-orange-500 h-48 flex items-center justify-center">
              <div className="text-8xl">👩‍💼</div>
            </div>
            <div className="p-6 text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Sarah Lim</h3>
              <p className="text-orange-600 font-semibold mb-3">Operations Manager</p>
              <p className="text-gray-600">Memastikan kualitas dan standar terbaik di setiap produk</p>
            </div>
          </div>

          {/* Team Member 3 */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition">
            <div className="bg-gradient-to-br from-orange-400 to-orange-500 h-48 flex items-center justify-center">
              <div className="text-8xl">👨‍🔬</div>
            </div>
            <div className="p-6 text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">David Chen</h3>
              <p className="text-orange-600 font-semibold mb-3">Product Developer</p>
              <p className="text-gray-600">Menciptakan inovasi rasa dan resep baru yang unik</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-orange-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">Siap Merasakan Kelezatan Kami? 🎉</h2>
          <p className="text-gray-600 text-lg mb-8 max-w-2xl mx-auto">Kunjungi menu kami dan temukan berbagai pilihan roti dan kue yang dibuat dengan penuh cinta untuk Anda</p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/menu"
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-orange-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Lihat Menu 🍰
            </Link>
            <Link href="/kontak" className="bg-white text-orange-600 border-2 border-orange-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-orange-50 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Hubungi Kami 📞
            </Link>
          </div>
        </div>
      </section>

      {/* Back to Home */}
      <div className="container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center text-orange-600 hover:text-orange-700 font-semibold">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
