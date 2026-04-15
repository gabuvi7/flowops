"use client";

import type React from "react";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { User } from "@/lib/supabase";

interface AuthContextType {
  user: User | null;
  supabaseUser: SupabaseUser | null;
  loading: boolean;
  isSupabaseEnabled: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<{ error: any }>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  updatePassword: (newPassword: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const isSupabaseEnabled = useMemo(() => isSupabaseConfigured(), []);

  const fetchUserProfile = useCallback(
    async (userId: string) => {
      if (!isSupabaseEnabled) return;

      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("users")
          .select("*")
          .eq("id", userId)
          .single();

        if (!error && data) {
          setUser(data);
        }
      } catch {
        // Silenciosamente falla
      }
    },
    [isSupabaseEnabled]
  );

  useEffect(() => {
    if (!isSupabaseEnabled) {
      setLoading(false);
      return;
    }

    const supabase = createClient();

    // Obtener sesión inicial
    const getInitialSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        // SIEMPRE establecer loading = false primero
        setLoading(false);

        if (session?.user) {
          setSupabaseUser(session.user);
          // Ejecutar fetchUserProfile sin bloquear
          fetchUserProfile(session.user.id).catch(() => {
            // Error ya manejado en fetchUserProfile
          });
        }
      } catch (error) {
        setLoading(false);
      }
    };

    getInitialSession();

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // SIEMPRE establecer loading = false primero
      setLoading(false);

      if (session?.user) {
        setSupabaseUser(session.user);
        // Ejecutar fetchUserProfile sin bloquear
        fetchUserProfile(session.user.id).catch(() => {
          // Error ya manejado en fetchUserProfile
        });
      } else {
        setSupabaseUser(null);
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isSupabaseEnabled, fetchUserProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseEnabled) {
        return { error: "Supabase no está configurado" };
      }

      try {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        return { error };
      } catch (error) {
        return { error };
      }
    },
    [isSupabaseEnabled]
  );

  const signOut = useCallback(async () => {
    if (!isSupabaseEnabled) return;

    setUser(null);
    setSupabaseUser(null);

    const supabase = createClient();
    await supabase.auth.signOut();
  }, [isSupabaseEnabled]);

  const updateProfile = useCallback(
    async (updates: Partial<User>) => {
      if (!isSupabaseEnabled || !user) {
        return { error: "Supabase no está configurado o no hay usuario" };
      }

      try {
        const supabase = createClient();
        const { error } = await supabase
          .from("users")
          .update(updates)
          .eq("id", user.id);

        if (error) return { error };

        setUser({ ...user, ...updates });
        return { error: null };
      } catch (error) {
        return { error };
      }
    },
    [isSupabaseEnabled, user]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      if (!isSupabaseEnabled) {
        return { error: "Supabase no está configurado" };
      }

      try {
        const supabase = createClient();
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });

        if (error) return { error };
        return { error: null };
      } catch (error) {
        return { error };
      }
    },
    [isSupabaseEnabled]
  );

  const updatePassword = useCallback(
    async (newPassword: string) => {
      if (!isSupabaseEnabled) {
        return { error: "Supabase no está configurado" };
      }

      try {
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (error) return { error };
        return { error: null };
      } catch (error) {
        return { error };
      }
    },
    [isSupabaseEnabled]
  );

  const value = useMemo(
    () => ({
      user,
      supabaseUser,
      loading,
      isSupabaseEnabled,
      signIn,
      signOut,
      updateProfile,
      resetPassword,
      updatePassword,
    }),
    [
      user,
      supabaseUser,
      loading,
      isSupabaseEnabled,
      signIn,
      signOut,
      updateProfile,
      resetPassword,
      updatePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
