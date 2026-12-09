import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Data Access Layer. Every page and Server Action in /app goes through here,
 * so authorization is checked next to the data, not only in the proxy.
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

export const requireBusiness = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/login");
  const supabase = await createClient();

  let { data: membership } = await supabase
    .from("business_members")
    .select("role, business:businesses(*)")
    .eq("user_id", user.id)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  if (!membership) {
    // First visit after confirming the email: create the workspace from the sign-up details.
    const company = (user.user_metadata?.company as string | undefined) ?? "";
    const { error } = await supabase.rpc("create_business_for_user", { p_name: company });
    if (error) throw new Error(error.message);
    ({ data: membership } = await supabase
      .from("business_members")
      .select("role, business:businesses(*)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle());
  }
  if (!membership?.business) throw new Error("Workspace not found");

  return { supabase, user, business: membership.business, role: membership.role };
});
