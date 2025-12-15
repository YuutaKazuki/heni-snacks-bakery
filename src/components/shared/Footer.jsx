import Link from "next/link";
import { Facebook, Instagram, MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-orange-500">Heni Snacks & Bakery</h3>
            <p className="text-gray-400 text-sm">Menyediakan snacks dan roti segar berkualitas tinggi untuk keluarga Indonesia sejak 2020.</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Menu Cepat</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/menu" className="text-gray-400 hover:text-orange-500 transition">
                  Lihat Menu
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="text-gray-400 hover:text-orange-500 transition">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="text-gray-400 hover:text-orange-500 transition">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Kontak</h4>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 text-orange-500 mr-2 flex-shrink-0 mt-1" />
                <span className="text-gray-400 text-sm">Jl. Jamin Ginting depan pasar 1 No.487, Padang Bulan, Kec. Medan Baru, Kota Medan, Sumatera Utara 20135</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-5 h-5 text-orange-500 mr-2" />
                <a href="tel:08127376605" className="text-gray-400 hover:text-orange-500 transition">
                  0812-7377-6605
                </a>
              </li>
              <li className="flex items-center">
                <Mail className="w-5 h-5 text-orange-500 mr-2" />
                <a href="mailto:henisnacks@gmail.com" className="text-gray-400 hover:text-orange-500 transition">
                  henisnacks@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Ikuti Kami</h4>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-600 transition">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-600 transition">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
          <p>© 2025 Heni Snacks & Bakery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
