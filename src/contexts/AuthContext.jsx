"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profileData } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();

        if (profileData) {
          setProfile(profileData);
          setUser({ ...session.user, role: profileData.role });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkUser() {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profileData } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();

        if (profileData) {
          setProfile(profileData);
          setUser({ ...session.user, role: profileData.role });
        }
      }
    } catch (error) {
      console.error("Error checking user:", error);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email, password) {
    try {
      // Step 1: Login
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      console.log("Login successful, user ID:", authData.user.id);

      // Step 2: Get profile
      const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("id", authData.user.id).single();

      if (profileError) {
        console.error("Profile error:", profileError);
        throw profileError;
      }

      console.log("Profile fetched:", profileData);

      // Step 3: Update state
      setUser({ ...authData.user, role: profileData.role });
      setProfile(profileData);

      // Step 4: Redirect
      console.log("Redirecting to:", profileData.role === "admin" ? "/admin" : "/customer");

      if (profileData.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/customer");
      }

      return authData;
    } catch (error) {
      console.error("Sign in error:", error);
      throw error;
    }
  }

  async function signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) throw error;
    return data;
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push("/login");
  }

  const value = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
    