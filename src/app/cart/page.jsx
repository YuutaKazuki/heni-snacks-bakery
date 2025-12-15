"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import toast from "react-hot-toast";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getTotal = useCartStore((state) => state.getTotal);

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    updateQuantity(productId, newQuantity);
  };

  const handleRemove = (productId, productName) => {
    removeItem(productId);
    toast.success(`${productName} dihapus dari keranjang`);
  };

  const total = getTotal();

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Keranjang Belanja</h1>
            <p className="text-xl">Review pesanan Anda sebelum checkout 🛒</p>
          </div>
        </section>

        {/* Cart Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {items.length === 0 ? (
              // Empty Cart
              <div className="text-center py-16">
                <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-6" />
                <h2 className="text-2xl font-bold mb-4">Keranjang Kosong</h2>
                <p className="text-gray-600 mb-8">Belum ada produk di keranjang Anda</p>
                <Link href="/menu" className="inline-block bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition">
                  Lihat Menu
                </Link>
              </div>
            ) : (
              // Cart with Items
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b">
                      <h2 className="text-xl font-bold">Produk ({items.length})</h2>
                    </div>
                    <div className="divide-y">
                      {items.map((item) => (
                        <div key={item.id} className="p-4 hover:bg-gray-50 transition">
                          <div className="flex gap-4">
                            {/* Product Image */}
                            <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                              <img src={item.image_url || "https://via.placeholder.com/100"} alt={item.name} className="w-full h-full object-cover" />
                            </div>

                            {/* Product Info */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                              <p className="text-orange-600 font-bold text-xl">Rp {item.price.toLocaleString("id-ID")}</p>

                              {/* Quantity Controls */}
                              <div className="flex items-center gap-3 mt-3">
                                <div className="flex items-center border rounded-lg overflow-hidden">
                                  <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className="px-3 py-2 hover:bg-gray-100 transition" disabled={item.quantity <= 1}>
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">{item.quantity}</span>
                                  <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className="px-3 py-2 hover:bg-gray-100 transition" disabled={item.quantity >= item.stock}>
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>

                                {/* Remove Button */}
                                <button onClick={() => handleRemove(item.id, item.name)} className="text-red-500 hover:text-red-700 transition p-2" title="Hapus dari keranjang">
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Subtotal */}
                              <div className="mt-2">
                                <span className="text-gray-600 text-sm">Subtotal: </span>
                                <span className="font-bold">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                              </div>

                              {/* Stock Warning */}
                              {item.quantity >= item.stock && <p className="text-red-500 text-sm mt-1">Stok maksimal: {item.stock}</p>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                    <h2 className="text-xl font-bold mb-6">Ringkasan Pesanan</h2>

                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>Rp {total.toLocaleString("id-ID")}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Ongkir</span>
                        <span className="text-green-600">Gratis</span>
                      </div>
                      <div className="border-t pt-3 flex justify-between text-xl font-bold">
                        <span>Total</span>
                        <span className="text-orange-600">Rp {total.toLocaleString("id-ID")}</span>
                      </div>
                    </div>

                    <Link href="/checkout" className="block w-full bg-orange-600 text-white text-center py-3 rounded-lg hover:bg-orange-700 transition font-semibold">
                      Lanjut ke Checkout
                    </Link>

                    <Link href="/menu" className="block w-full text-center py-3 mt-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                      Lanjut Belanja
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
