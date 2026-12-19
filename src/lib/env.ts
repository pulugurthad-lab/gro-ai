import type { VideoProviderId } from "./types";

export function getProviderConfig(): {
  provider: VideoProviderId;
  configured: boolean;
  missingEnvVars: string[];
} {
  const raw = (process.env.VIDEO_PROVIDER ?? "none").toLowerCase();
  const provider: VideoProviderId =
    raw === "runway" || raw === "kling" || raw === "luma" || raw === "veo"
      ? raw
      : "none";

  const keyMap: Record<Exclude<VideoProviderId, "none">, string> = {
    runway: "RUNWAY_API_KEY",
    kling: "KLING_API_KEY",
    luma: "LUMA_API_KEY",
    veo: "GOOGLE_VEO_API_KEY",
  };

  if (provider === "none") {
    return {
      provider,
      configured: false,
      missingEnvVars: ["VIDEO_PROVIDER", ...Object.values(keyMap)],
    };
  }

  const requiredKey = keyMap[provider];
  const hasKey = Boolean(process.env[requiredKey]?.trim());

  return {
    provider,
    configured: hasKey,
    missingEnvVars: hasKey ? [] : [requiredKey],
  };
}
