import { NextResponse } from "next/server";
import { z } from "zod";
import { dispatchVideoGeneration } from "@/lib/providers/videoAdapter";

export const runtime = "edge";

const schema = z.object({
  mode: z.enum([
    "home",
    "create-video",
    "ai-dance-studio",
    "photo-animation",
    "ai-avatar",
    "text-to-video",
    "image-to-video",
    "video-translation",
    "templates",
    "my-creations",
    "pricing",
    "account-settings",
  ]),
  prompt: z.string().min(5).max(2000),
  durationSec: z.union([
    z.literal(5),
    z.literal(10),
    z.literal(15),
    z.literal(30),
    z.literal(45),
    z.literal(60),
  ]),
  aspectRatio: z.enum(["9:16", "16:9", "1:1"]),
  language: z.string().min(2).max(40),
  consentConfirmed: z.boolean().refine((v) => v === true, {
    message: "Likeness/rights consent must be confirmed before generation.",
  }),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await dispatchVideoGeneration(parsed.data);
    const httpStatus = result.status === "setup_required" ? 503 : 202;
    return NextResponse.json(result, { status: httpStatus });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body." },
      { status: 400 }
    );
  }
}
