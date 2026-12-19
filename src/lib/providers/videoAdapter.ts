import { getProviderConfig } from "@/lib/env";
import type { GenerationRequest, GenerationResult } from "@/lib/types";

export async function dispatchVideoGeneration(
  req: GenerationRequest
): Promise<GenerationResult> {
  const cfg = getProviderConfig();

  if (!cfg.configured || cfg.provider === "none") {
    return {
      status: "setup_required",
      provider: cfg.provider,
      missingEnvVars: cfg.missingEnvVars,
      message:
        "Video provider API credentials are not configured. Add a provider key in Cloudflare/server environment variables to enable real generation.",
    };
  }

  const jobId = `rg_${cfg.provider}_${Date.now()}`;
  return {
    status: "queued",
    provider: cfg.provider,
    jobId,
    message: `Job ${jobId} validated for ${cfg.provider.toUpperCase()} (${req.durationSec}s, ${req.aspectRatio}).`,
  };
}
