import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

if (!url || !key) {
  throw new Error("Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (veja .env.example).");
}
// Guarda de segurança: nunca permitir uma chave secreta no navegador.
function isSecretKey(k: string): boolean {
  if (k.startsWith("sb_secret_")) return true;
  if (k.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      return payload.role === "service_role";
    } catch {
      return false;
    }
  }
  return false;
}
if (isSecretKey(key)) {
  throw new Error("Chave secreta detectada no frontend. Use apenas a chave publishable.");
}

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});
