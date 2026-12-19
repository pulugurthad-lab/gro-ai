import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "edge";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json(
      { verified: false, error: "RAZORPAY_KEY_SECRET is not configured." },
      { status: 503 }
    );
  }

  const body: unknown = await request.json();
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { verified: false, error: "Invalid payment verification payload." },
      { status: 400 }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  const expected = await hmacSha256Hex(
    secret,
    `${razorpay_order_id}|${razorpay_payment_id}`
  );

  if (!timingSafeEqualHex(razorpay_signature.toLowerCase(), expected.toLowerCase())) {
    return NextResponse.json(
      { verified: false, error: "Signature mismatch." },
      { status: 401 }
    );
  }

  return NextResponse.json({ verified: true, plan: "premium_399_inr" });
}
