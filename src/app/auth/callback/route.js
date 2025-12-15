import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/";

  console.log("Auth callback:", { type, token_hash: !!token_hash });

  if (token_hash && type) {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      console.log("✅ Email verified successfully!");
      return NextResponse.redirect(new URL("/login?verified=true", request.url));
    } else {
      console.error("❌ Verification error:", error);
      return NextResponse.redirect(new URL("/login?error=verification_failed", request.url));
    }
  }

  // Fallback redirect
  return NextResponse.redirect(new URL(next, request.url));
}
