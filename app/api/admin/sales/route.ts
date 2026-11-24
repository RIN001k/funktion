import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, expectedSessionValue } from "@/lib/auth";
import { setSalesFlag, getSalesFlags, type SalesFlagKey } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Used by the two buttons on /admin. Same login as the dashboard.
// Body: { what: "presale" | "sales", closed: boolean }
export async function POST(req: NextRequest) {
  const cookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const secret = expectedSessionValue();
  if (!secret || cookie !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const key: SalesFlagKey | null =
    body?.what === "presale"
      ? "presale_closed"
      : body?.what === "sales"
      ? "sales_closed"
      : null;
  if (!key || typeof body?.closed !== "boolean") {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  try {
    await setSalesFlag(key, body.closed);
    return NextResponse.json(await getSalesFlags(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err: any) {
    console.error("admin sales switch error", err);
    return NextResponse.json(
      {
        error:
          "Could not save. Did you run supabase-migration-site-settings.sql in Supabase?",
        detail: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
