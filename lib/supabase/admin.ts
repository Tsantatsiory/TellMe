import { createClient } from "@supabase/supabase-js";
import { env, requireServerEnv } from "@/lib/env";

export function createAdminClient() {
  const { SUPABASE_SERVICE_ROLE_KEY } = requireServerEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
}
