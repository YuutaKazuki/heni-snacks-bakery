"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showVerifiedMessage, setShowVerifiedMessage] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "true") {
      setShowVerifiedMessage(true);
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  async function handleLogin(e) {
    e.preventDefault();

    console.log("=== LOGIN START ===");
    console.log("Email:", email);
    console.log("Timestamp:", new Date().toISOString());

    setError("");
    setLoading(true);

    try {
      // STEP 1: Auth - HAPUS TIMEOUT RACE CONDITION
      console.log("Step 1: Attempting auth...");

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (authError) {
        console.error("❌ AUTH ERROR:", authError);
        throw authError;
      }

      console.log("✅ Step 1: Auth SUCCESS!");
      console.log("User ID:", authData.user.id);

      // STEP 2: Fetch profile - TANPA TIMEOUT
      console.log("Step 2: Fetching profile...");

      const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();

      if (profileError) {
        console.warn("⚠️ Profile error:", profileError.message);
        console.log("Redirecting without profile to home...");
        router.push("/");
        return;
      }

      console.log("✅ Step 2: Profile SUCCESS!");
      console.log("Full name:", profileData.full_name);
      console.log("Role:", profileData.role);

      // STEP 3: Redirect based on role
      if (profileData.role === "admin") {
        console.log("🔐 Redirecting to /admin");
        router.push("/admin");
      } else {
        console.log("🏠 Redirecting to /");
        router.push("/");
      }

      console.log("=== LOGIN END ===");
    } catch (error) {
      console.error("=== LOGIN ERROR ===", error);
      console.log("Error details:", {
        message: error.message,
        name: error.name,
      });

      let errorMessage = "Login gagal. Cek email dan password Anda.";

      if (error.message.includes("Invalid login credentials")) {
        errorMessage = "❌ Email atau password salah!";
      } else if (error.message.includes("Email not confirmed")) {
        errorMessage = "📧 Email belum diverifikasi. Cek inbox Anda.";
      } else if (error.message.includes("timeout")) {
        errorMessage = "⏱️ Koneksi timeout. Coba lagi.";
      } else if (error.message.includes("fetch")) {
        errorMessage = "🌐 Koneksi internet bermasalah. Periksa koneksi Anda.";
      }

      setError(errorMessage);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🍰</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Heni Bakery</h1>
          <p className="text-gray-600">Masuk ke akun Anda</p>
        </div>

        {showVerifiedMessage && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded mb-6">
            <div className="flex items-start">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <p className="font-semibold">✅ Email Terverifikasi!</p>
                <p className="text-sm mt-1">Silakan login.</p>
              </div>
              <button onClick={() => setShowVerifiedMessage(false)} className="ml-2 text-green-500 hover:text-green-700">
                ×
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                placeholder="Masukkan Email Anda"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Memproses...
              </div>
            ) : (
              "Masuk"
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Belum punya akun?{" "}
            <Link href="/register" className="text-orange-600 hover:text-orange-800 font-semibold">
              Daftar sekarang
            </Link>
          </p>
        </div>

        <div className="text-center mt-4">
          <Link href="/" className="text-gray-500 text-sm hover:text-gray-700 flex items-center justify-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
