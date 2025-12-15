"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingCart, Menu, X, Package } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const itemCount = useCartStore((state) => state.items.length);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-orange-600">
            Heni Snacks & Bakery
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-orange-600 transition font-medium">
              Home
            </Link>
            <Link href="/menu" className="text-gray-700 hover:text-orange-600 transition font-medium">
              Menu
            </Link>
            <Link href="/tentang" className="text-gray-700 hover:text-orange-600 transition font-medium">
              Tentang
            </Link>
            <Link href="/kontak" className="text-gray-700 hover:text-orange-600 transition font-medium">
              Kontak
            </Link>
            <Link href="/my-orders" className="text-gray-700 hover:text-orange-600 transition font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              Riwayat Pesanan
            </Link>
          </div>

          {/* Right Side - Cart & Auth */}
          <div className="flex items-center space-x-4">
            {/* Cart Icon with Badge */}
            <Link href="/cart" className="relative">
              <ShoppingCart className="w-6 h-6 text-gray-700 hover:text-orange-600 transition" />
              {mounted && itemCount > 0 && <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{itemCount}</span>}
            </Link>

            {/* Auth Buttons - Desktop */}
            <div className="hidden md:flex items-center space-x-4">
              <Link href="/login" className="text-gray-700 hover:text-orange-600 transition font-medium">
                Login
              </Link>
              <Link href="/register" className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition font-semibold">
                Register
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-700 hover:text-orange-600 transition" aria-label="Toggle menu">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link href="/" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-600 transition font-medium py-2">
                Home
              </Link>
              <Link href="/menu" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-600 transition font-medium py-2">
                Menu
              </Link>
              <Link href="/my-orders" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-600 transition font-medium py-2 flex items-center gap-2">
                <Package className="w-4 h-4" />
                Riwayat Pesanan
              </Link>
              <Link href="/tentang" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-600 transition font-medium py-2">
                Tentang
              </Link>
              <Link href="/kontak" onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-orange-600 transition font-medium py-2">
                Kontak
              </Link>

              {/* Auth Buttons - Mobile */}
              <div className="flex flex-col space-y-2 pt-4 border-t">
                <Link href="/login" onClick={() => setIsOpen(false)} className="text-center text-gray-700 hover:text-orange-600 transition font-medium py-2">
                  Login
                </Link>
                <Link href="/register" onClick={() => setIsOpen(false)} className="text-center bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition font-semibold">
                  Register
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
