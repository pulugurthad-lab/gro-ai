import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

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

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const sigBuf = Buffer.from(razorpay_signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  const valid =
    sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

  if (!valid) {
    return NextResponse.json(
      { verified: false, error: "Signature mismatch." },
      { status: 401 }
    );
  }

  return NextResponse.json({ verified: true, plan: "premium_399_inr" });
}
