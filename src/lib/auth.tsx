import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Member } from "./types";

interface AuthCtx {
  session: Session | null;
  me: Member | null;
  loading: boolean;
  reloadMe: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadMe(s: Session | null) {
    if (!s) {
      setMe(null);
      return;
    }
    const { data } = await supabase.from("members").select("*").eq("user_id", s.user.id).maybeSingle();
    setMe((data as Member | null) ?? null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadMe(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        // Executa fora do callback para não travar o cliente de auth.
        setTimeout(() => void loadMe(s), 0);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <Ctx.Provider
      value={{
        session,
        me,
        loading,
        reloadMe: () => loadMe(session),
        signOut: async () => {
          await supabase.auth.signOut();
          setMe(null);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth fora do AuthProvider");
  return c;
}
