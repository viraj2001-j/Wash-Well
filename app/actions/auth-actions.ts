"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revokeAppSession } from "@/lib/auth/session";

export async function logout() {
  const supabase = await createClient();
  await revokeAppSession();
  await supabase.auth.signOut();
  redirect("/login");
}