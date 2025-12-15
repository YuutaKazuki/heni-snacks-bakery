import { createBrowserClient } from "@supabase/ssr";

// Debug environment variables
console.log("=== Supabase Client Init ===");
console.log("URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log("Key exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
console.log("Key length:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing!");
}

if (!supabaseAnonKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing!");
}

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  global: {
    headers: {
      "x-application-name": "heni-app",
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Export fungsi createClient untuk kompatibilitas
export const createClient = () => supabase;

console.log("Supabase client created successfully");

// Test connection
if (typeof window !== "undefined") {
  console.log("Testing Supabase connection...");
  supabase.auth
    .getSession()
    .then(({ data, error }) => {
      if (error) {
        console.error("Supabase connection test FAILED:", error);
      } else {
        console.log("Supabase connection test SUCCESS:", data ? "Session exists" : "No session");
      }
    })
    .catch((err) => {
      console.error("Supabase connection test ERROR:", err);
    });
}
