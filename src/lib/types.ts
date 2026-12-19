export type NavSection =
  | "home"
  | "create-video"
  | "ai-dance-studio"
  | "photo-animation"
  | "ai-avatar"
  | "text-to-video"
  | "image-to-video"
  | "video-translation"
  | "templates"
  | "my-creations"
  | "pricing"
  | "account-settings";

export type VideoProviderId = "none" | "runway" | "kling" | "luma" | "veo";

export interface GenerationRequest {
  mode: NavSection;
  prompt: string;
  durationSec: 5 | 10 | 15 | 30 | 45 | 60;
  aspectRatio: "9:16" | "16:9" | "1:1";
  language: string;
  consentConfirmed: boolean;
  provider?: VideoProviderId;
}

export interface GenerationResult {
  status: "queued" | "setup_required" | "error";
  provider: VideoProviderId;
  message: string;
  missingEnvVars?: string[];
  jobId?: string;
}
