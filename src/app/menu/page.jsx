"use client";

import { useState, useEffect } from "react";
import { ShoppingCart } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/stores/cartStore";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import toast from "react-hot-toast";

export default function MenuPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);

      const { data: categoriesData } = await supabase.from("categories").select("*").eq("is_active", true).order("name");

      const { data: productsData, error } = await supabase
        .from("products")
        .select(
          `
          *,
          categories (
            id,
            name,
            slug
          )
        `
        )
        .eq("is_available", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setCategories(categoriesData || []);
      setProducts(productsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = filter === "all" ? products : products.filter((p) => p.category_id === filter);

  const handleAddToCart = (product) => {
    if (product.stock <= 0) {
      toast.error("Produk sedang habis");
      return;
    }

    addItem(
      {
        id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        image_url: product.image_url,
        stock: product.stock,
      },
      1
    );

    toast.success(`${product.name} ditambahkan ke keranjang!`);
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Menu Kami</h1>
            <p className="text-xl">Pilih produk favorit Anda 🍰🍞</p>
          </div>
        </section>

        <section className="py-8 bg-white border-b sticky top-16 z-40">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap gap-3 justify-center">
              <button onClick={() => setFilter("all")} className={`px-6 py-2 rounded-full font-medium transition ${filter === "all" ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>
                Semua
              </button>
              {categories.map((cat) => (
                <button key={cat.id} onClick={() => setFilter(cat.id)} className={`px-6 py-2 rounded-full font-medium transition ${filter === cat.id ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
                <p className="mt-4 text-gray-600">Memuat produk...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">Tidak ada produk tersedia</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="aspect-square bg-gray-200 relative">
                      <img src={product.image_url || "https://via.placeholder.com/400x400?text=No+Image"} alt={product.name} className="w-full h-full object-cover" />
                      {product.stock <= 5 && product.stock > 0 && <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">Stok {product.stock}</div>}
                    </div>
                    <div className="p-4">
                      <div className="mb-2">
                        <span className="inline-block bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded">{product.categories?.name || "Uncategorized"}</span>
                      </div>
                      <h3 className="text-lg font-bold mb-2">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-orange-600">Rp {parseFloat(product.price).toLocaleString("id-ID")}</span>
                        <button onClick={() => handleAddToCart(product)} disabled={product.stock <= 0} className="bg-orange-600 text-white p-2 rounded-lg hover:bg-orange-700 transition">
                          <ShoppingCart className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
