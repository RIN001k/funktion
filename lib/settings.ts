import { supabaseAdmin } from "./supabase";
import { EVENT_NAME, EVENT_DATE } from "./stripe";

// Switches controlled from the /admin dashboard (no redeploy needed).
// They are stored in the `site_settings` table as the key of the event
// they were closed for — so when EVENT_NAME / EVENT_DATE change for the
// next event, last event's "closed" switches stop applying by themselves.
const EVENT_KEY = `${EVENT_NAME}|${EVENT_DATE}`;

export type SalesFlagKey = "presale_closed" | "sales_closed";
export type SalesFlags = { presaleClosed: boolean; salesClosed: boolean };

// Table not created yet (migration not run): treat as "nothing closed"
// so the public site keeps working.
function isMissingTable(err: { code?: string; message?: string }) {
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    /site_settings/.test(err.message || "")
  );
}

export async function getSalesFlags(): Promise<SalesFlags> {
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("key, value")
    .in("key", ["presale_closed", "sales_closed"]);

  if (error) {
    if (isMissingTable(error)) return { presaleClosed: false, salesClosed: false };
    throw error;
  }
  const closedFor = (k: SalesFlagKey) =>
    (data || []).some((r) => r.key === k && r.value === EVENT_KEY);
  return {
    presaleClosed: closedFor("presale_closed"),
    salesClosed: closedFor("sales_closed"),
  };
}

export async function setSalesFlag(key: SalesFlagKey, closed: boolean) {
  const { error } = closed
    ? await supabaseAdmin
        .from("site_settings")
        .upsert({ key, value: EVENT_KEY, updated_at: new Date().toISOString() })
    : await supabaseAdmin.from("site_settings").delete().eq("key", key);
  if (error) throw error;
}
