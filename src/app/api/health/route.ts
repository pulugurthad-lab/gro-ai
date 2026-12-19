import { NextResponse } from "next/server";
import { getProviderConfig } from "@/lib/env";

export const runtime = "edge";

export async function GET() {
  const provider = getProviderConfig();
  return NextResponse.json({
    ok: true,
    service: "ReelGenius AI",
    timestamp: new Date().toISOString(),
    providerConfigured: provider.configured,
    activeProvider: provider.provider,
  });
}
