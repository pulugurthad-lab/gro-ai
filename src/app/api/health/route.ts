import { NextResponse } from "next/server";
import { getProviderConfig } from "@/lib/env";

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
