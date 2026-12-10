// src/lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export interface Profile {
  id: string;
  username: string;
  email: string | null;
  fullname: string | null;
  avatar_url: string | null;
  phone: string | null;
  organization: string | null;
  birthdate: string | null;
  language: string;
  role: "siswa" | "guru" | "admin";
  notifications: Record<string, unknown>;
  last_active: string;
  created_at: string;
  updated_at: string;
  favorite_quiz: unknown[];
  is_profile_public: boolean;
  is_blocked: boolean;
  blocked_at: string | null;
  nickname: string | null;
  country_id: number | null;
  state_id: number | null;
  city_id: number | null;
  deleted_at: string | null;
  grade: string | null;
  gender: "L" | "P" | null;
  admin_since: string | null;
}