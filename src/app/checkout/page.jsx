"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Package, CreditCard, Copy, Check, Upload, X, User } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";
import { supabase } from "@/lib/supabase/client";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import toast from "react-hot-toast";

const STORE_ADDRESS = "Jl. Jamin Ginting depan pasar 1 No.487, Padang Bulan, Medan";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    deliveryMethod: "delivery",
    deliveryAddress: "",
    scheduledDate: "",
    scheduledTime: "",
    paymentMethod: "bank_transfer",
    paymentProof: null,
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [copiedDana, setCopiedDana] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [mounted, setMounted] = useState(false);

  // Check if mounted (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if cart is empty (only after mounted)
  useEffect(() => {
    if (mounted && items.length === 0) {
      router.replace("/menu");
    }
  }, [mounted, items.length, router]);

  // Don't render anything until mounted
  if (!mounted) {
    return null;
  }

  // Show nothing if cart is empty (will redirect)
  if (items.length === 0) {
    return null;
  }

  const subtotal = getTotal();
  const deliveryFee = formData.deliveryMethod === "delivery" ? 15000 : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Ukuran file maksimal 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("File harus berupa gambar");
        return;
      }

      setFormData((prev) => ({ ...prev, paymentProof: file }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, paymentProof: null }));
    setPreviewImage(null);
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === "dana") {
      setCopiedDana(true);
      setTimeout(() => setCopiedDana(false), 2000);
    } else {
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2000);
    }
    toast.success("Nomor berhasil disalin!");
  };

  const uploadPaymentProof = async (file) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `payment-proofs/${fileName}`;

    const { data, error } = await supabase.storage.from("payments").upload(filePath, file);

    if (error) throw error;

    const { data: urlData } = supabase.storage.from("payments").getPublicUrl(filePath);

    return urlData.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation - Customer Info
    if (!formData.customerName.trim()) {
      toast.error("Nama lengkap harus diisi!");
      return;
    }

    if (!formData.customerPhone.trim()) {
      toast.error("No. telepon harus diisi!");
      return;
    }

    if (!formData.customerEmail.trim()) {
      toast.error("Email harus diisi!");
      return;
    }

    // Validation - Delivery
    if (formData.deliveryMethod === "delivery" && !formData.deliveryAddress.trim()) {
      toast.error("Alamat pengiriman harus diisi!");
      return;
    }

    if (!formData.scheduledDate || !formData.scheduledTime) {
      toast.error("Jadwal pengiriman harus diisi!");
      return;
    }

    if (!formData.paymentProof) {
      toast.error("Bukti pembayaran harus diupload!");
      return;
    }

    setLoading(true);

    try {
      console.log("=== MULAI PROSES CHECKOUT ===");

      // Upload payment proof
      console.log("1. Upload bukti pembayaran...");
      const paymentProofUrl = await uploadPaymentProof(formData.paymentProof);
      console.log("✓ Bukti pembayaran berhasil diupload:", paymentProofUrl);

      // Generate order number
      const orderNumber = `ORD-${Date.now()}`;
      console.log("✓ Order number:", orderNumber);

      // Prepare order data
      const orderPayload = {
        order_number: orderNumber,
        customer_name: formData.customerName,
        customer_phone: formData.customerPhone,
        customer_email: formData.customerEmail,
        total_amount: subtotal,
        delivery_fee: deliveryFee,
        grand_total: grandTotal,
        delivery_method: formData.deliveryMethod,
        delivery_address: formData.deliveryAddress || null,
        scheduled_date: formData.scheduledDate,
        scheduled_time: formData.scheduledTime,
        payment_method: formData.paymentMethod,
        payment_proof_url: paymentProofUrl,
        payment_status: "pending",
        order_status: "pending",
        notes: formData.notes || null,
      };

      console.log("2. Data pesanan yang akan dikirim:", orderPayload);

      // Save order to database
      const { data: orderData, error: orderError } = await supabase.from("orders").insert(orderPayload).select().single();

      if (orderError) {
        console.error("❌ ERROR SAAT INSERT ORDER:", orderError);
        throw new Error(orderError.message || "Gagal menyimpan pesanan ke database");
      }

      console.log("✓ Pesanan berhasil disimpan:", orderData);

      // Save order items
      const orderItems = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      }));

      console.log("3. Data item pesanan:", orderItems);

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

      if (itemsError) {
        console.error("❌ ERROR SAAT INSERT ITEMS:", itemsError);
        throw new Error(itemsError.message || "Gagal menyimpan item pesanan");
      }

      console.log("✓ Item pesanan berhasil disimpan");
      console.log("=== CHECKOUT BERHASIL ===");

      // Show success message
      toast.success("Pesanan berhasil dibuat!");

      // Redirect to success page
      console.log("🎉 REDIRECTING TO ORDER SUCCESS:", orderNumber);
      const successUrl = `/order-success?orderNumber=${orderNumber}`;
      console.log("Redirect URL:", successUrl);

      // Clear cart after redirect (dengan delay)
      setTimeout(() => {
        clearCart();
      }, 100);

      // Use window.location for reliable redirect
      window.location.href = successUrl;
    } catch (error) {
      console.error("=== ERROR CHECKOUT ===");
      console.error("Error object:", error);
      console.error("Error message:", error.message);

      const errorMessage = error.message || "Terjadi kesalahan. Silakan coba lagi.";
      toast.error("Gagal membuat pesanan: " + errorMessage);
      setLoading(false);
    }
  };

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Checkout</h1>
            <p className="text-xl">Lengkapi informasi pengiriman Anda 📦</p>
          </div>
        </section>

        {/* Checkout Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Forms */}
                <div className="lg:col-span-2 space-y-6">
                  {/* CUSTOMER INFORMATION - PALING ATAS */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center gap-2 mb-6">
                      <User className="w-6 h-6 text-orange-600" />
                      <h2 className="text-xl font-bold">Informasi Customer</h2>
                    </div>

                    <div className="space-y-4">
                      {/* Nama Lengkap */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Nama Lengkap <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="customerName"
                          value={formData.customerName}
                          onChange={handleInputChange}
                          placeholder="Masukkan nama lengkap Anda"
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                        />
                      </div>

                      {/* No. Telepon */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          No. Telepon/WhatsApp <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="customerPhone"
                          value={formData.customerPhone}
                          onChange={handleInputChange}
                          placeholder="08xxxxxxxxxx"
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          name="customerEmail"
                          value={formData.customerEmail}
                          onChange={handleInputChange}
                          placeholder="email@example.com"
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery Method */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-6 h-6 text-orange-600" />
                      <h2 className="text-xl font-bold">Metode Pengiriman</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition ${formData.deliveryMethod === "delivery" ? "border-orange-600 bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <input type="radio" name="deliveryMethod" value="delivery" checked={formData.deliveryMethod === "delivery"} onChange={handleInputChange} className="sr-only" />
                        <div className="flex items-center gap-3">
                          <MapPin className="w-5 h-5 text-orange-600" />
                          <div>
                            <div className="font-semibold">Delivery</div>
                            <div className="text-sm text-gray-600">Rp 15.000</div>
                          </div>
                        </div>
                      </label>

                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition ${formData.deliveryMethod === "pickup" ? "border-orange-600 bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <input type="radio" name="deliveryMethod" value="pickup" checked={formData.deliveryMethod === "pickup"} onChange={handleInputChange} className="sr-only" />
                        <div className="flex items-center gap-3">
                          <Package className="w-5 h-5 text-orange-600" />
                          <div>
                            <div className="font-semibold">Pickup</div>
                            <div className="text-sm text-gray-600">Gratis</div>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Delivery Address */}
                  {formData.deliveryMethod === "delivery" && (
                    <div className="bg-white rounded-lg shadow-md p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <MapPin className="w-6 h-6 text-orange-600" />
                        <h2 className="text-xl font-bold">Alamat Pengiriman</h2>
                      </div>
                      <textarea
                        name="deliveryAddress"
                        value={formData.deliveryAddress}
                        onChange={handleInputChange}
                        rows={4}
                        placeholder="Masukkan alamat lengkap pengiriman..."
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-600"
                        required
                      />
                      <p className="text-sm text-gray-600 mt-2">📍 Area pengiriman: Medan dan sekitarnya</p>
                    </div>
                  )}

                  {/* Pickup Address Info */}
                  {formData.deliveryMethod === "pickup" && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <h3 className="font-semibold mb-2">📍 Lokasi Pickup:</h3>
                      <p className="text-gray-700">{STORE_ADDRESS}, Sumatera Utara 20135</p>
                    </div>
                  )}

                  {/* Schedule */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-6 h-6 text-orange-600" />
                      <h2 className="text-xl font-bold">Jadwal {formData.deliveryMethod === "delivery" ? "Pengiriman" : "Pickup"}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Tanggal <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="scheduledDate"
                          value={formData.scheduledDate}
                          onChange={handleInputChange}
                          min={minDate}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-600"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Waktu <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="time"
                          name="scheduledTime"
                          value={formData.scheduledTime}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-600"
                          required
                        />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">⏰ Minimum pemesanan H-1</p>
                  </div>

                  {/* Payment Method */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <CreditCard className="w-6 h-6 text-orange-600" />
                      <h2 className="text-xl font-bold">Metode Pembayaran</h2>
                    </div>
                    <div className="space-y-3">
                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition block ${formData.paymentMethod === "bank_transfer" ? "border-orange-600 bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <div className="flex items-center gap-3">
                          <input type="radio" name="paymentMethod" value="bank_transfer" checked={formData.paymentMethod === "bank_transfer"} onChange={handleInputChange} className="w-4 h-4 text-orange-600" />
                          <div className="flex-1">
                            <div className="font-semibold">Transfer Bank BRI</div>
                            <div className="text-sm text-gray-600">Transfer ke rekening BRI</div>
                          </div>
                        </div>

                        {formData.paymentMethod === "bank_transfer" && (
                          <div className="mt-4 pt-4 border-t">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <p className="text-sm font-semibold mb-2">🏦 Nomor Rekening BRI:</p>
                              <div className="flex items-center justify-between bg-white rounded px-3 py-2">
                                <span className="font-mono text-lg font-bold">3347 0105 5372 534</span>
                                <button type="button" onClick={() => copyToClipboard("334701055372534", "bank")} className="text-orange-600 hover:text-orange-700 p-1" title="Salin nomor">
                                  {copiedBank ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                </button>
                              </div>
                              <p className="text-sm text-gray-700 mt-2">a.n. Heni Snacks & Bakery</p>
                            </div>
                          </div>
                        )}
                      </label>

                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition block ${formData.paymentMethod === "dana" ? "border-orange-600 bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <div className="flex items-center gap-3">
                          <input type="radio" name="paymentMethod" value="dana" checked={formData.paymentMethod === "dana"} onChange={handleInputChange} className="w-4 h-4 text-orange-600" />
                          <div className="flex-1">
                            <div className="font-semibold">DANA</div>
                            <div className="text-sm text-gray-600">Pembayaran via DANA</div>
                          </div>
                        </div>

                        {formData.paymentMethod === "dana" && (
                          <div className="mt-4 pt-4 border-t">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <p className="text-sm font-semibold mb-2">💳 Nomor DANA:</p>
                              <div className="flex items-center justify-between bg-white rounded px-3 py-2">
                                <span className="font-mono text-lg font-bold">0812-7737-6605</span>
                                <button type="button" onClick={() => copyToClipboard("081277376605", "dana")} className="text-orange-600 hover:text-orange-700 p-1" title="Salin nomor">
                                  {copiedDana ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                </button>
                              </div>
                              <p className="text-sm text-gray-700 mt-2">a.n. Heni</p>
                            </div>
                          </div>
                        )}
                      </label>
                    </div>

                    {/* Upload Payment Proof */}
                    <div className="mt-6">
                      <label className="block text-sm font-medium mb-2">
                        Upload Bukti Pembayaran <span className="text-red-500">*</span>
                      </label>

                      {!previewImage ? (
                        <label className="block border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-600 hover:bg-orange-50 transition">
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                          <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                          <p className="text-sm font-medium text-gray-700 mb-1">Klik untuk upload bukti transfer</p>
                          <p className="text-xs text-gray-500">PNG, JPG, JPEG (Max 5MB)</p>
                        </label>
                      ) : (
                        <div className="relative border-2 border-green-500 rounded-lg overflow-hidden">
                          <img src={previewImage} alt="Payment proof preview" className="w-full h-64 object-contain bg-gray-50" />
                          <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition shadow-lg" title="Hapus gambar">
                            <X className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">✓ Bukti pembayaran siap diupload</div>
                        </div>
                      )}

                      <p className="text-xs text-gray-600 mt-2">💡 Pastikan foto bukti transfer jelas dan terbaca</p>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">Catatan (Opsional)</h2>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder="Contoh: Jangan terlalu manis, tolong kirim pagi..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </div>
                </div>

                {/* Right Column - Order Summary */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                    <h2 className="text-xl font-bold mb-6">Ringkasan Pesanan</h2>

                    {/* Items */}
                    <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3 pb-3 border-b">
                          <img src={item.image_url} alt={item.name} className="w-16 h-16 object-cover rounded" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">{item.name}</h3>
                            <p className="text-sm text-gray-600">
                              {item.quantity} x Rp {item.price.toLocaleString("id-ID")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal ({items.length} item)</span>
                        <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Ongkir</span>
                        <span className={deliveryFee === 0 ? "text-green-600" : ""}>{deliveryFee === 0 ? "Gratis" : `Rp ${deliveryFee.toLocaleString("id-ID")}`}</span>
                      </div>
                      <div className="border-t pt-3 flex justify-between text-xl font-bold">
                        <span>Total</span>
                        <span className="text-orange-600">Rp {grandTotal.toLocaleString("id-ID")}</span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button type="submit" disabled={loading} className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed">
                      {loading ? "Memproses..." : "Buat Pesanan"}
                    </button>

                    <p className="text-xs text-gray-600 mt-4 text-center">Dengan melanjutkan, Anda menyetujui syarat dan ketentuan kami</p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
