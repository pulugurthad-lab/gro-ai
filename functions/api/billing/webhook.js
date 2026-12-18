// Verifies X-Razorpay-Signature using Web Crypto HMAC-SHA256 on raw request bytes
async function verifySignature(rawBody, signatureHex, secret) {
  if (!signatureHex || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const expectedHex = Array.from(new Uint8Array(sigBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  if (expectedHex.length !== signatureHex.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expectedHex.length; i++) {
    mismatch |= expectedHex.charCodeAt(i) ^ signatureHex.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function onRequestPost({ request, env }) {
  const rawBody = await request.text();
  const signature = request.headers.get('X-Razorpay-Signature') || '';
  const eventId = request.headers.get('x-razorpay-event-id') || '';

  const isValid = await verifySignature(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET);
  if (!isValid) {
    return new Response('Invalid signature', { status: 401 });
  }

  // Idempotency guard against duplicate Razorpay deliveries
  if (eventId) {
    const seen = await env.DB.prepare('SELECT event_id FROM webhook_events WHERE event_id = ?').bind(eventId).first();
    if (seen) return new Response('Already processed', { status: 200 });
    await env.DB.prepare('INSERT INTO webhook_events (event_id, event_type, processed_at) VALUES (?, ?, ?)').bind(eventId, 'razorpay', Date.now()).run();
  }

  const payload = JSON.parse(rawBody);
  const event = payload.event;
  const subEntity = payload.payload?.subscription?.entity;

  if ((event === 'subscription.activated' || event === 'subscription.charged') && subEntity) {
    const userId = subEntity.notes?.user_id;
    const planType = subEntity.notes?.plan_type || 'monthly';
    const durationMs = planType === 'yearly' ? 366 * 24 * 60 * 60 * 1000 : 32 * 24 * 60 * 60 * 1000;
    const expiresAt = Date.now() + durationMs;

    if (userId) {
      await env.DB.prepare(
        'UPDATE users SET plan = ?, subscription_id = ?, plan_expires_at = ? WHERE id = ?'
      ).bind(planType, subEntity.id, expiresAt, userId).run();
    }
  }

  if ((event === 'subscription.cancelled' || event === 'subscription.halted') && subEntity) {
    const userId = subEntity.notes?.user_id;
    if (userId) {
      await env.DB.prepare('UPDATE users SET plan = ? WHERE id = ?').bind('free', userId).run();
    }
  }

  return new Response('OK', { status: 200 });
}
