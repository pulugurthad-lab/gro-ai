import { hashPassword, randomHex } from './_utils.js';

export async function onRequestPost({ request, env }) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(cleanEmail).first();
    if (!user) return Response.json({ error: 'Invalid email or password.' }, { status: 401 });

    const checkHash = await hashPassword(password || '', user.salt);
    if (checkHash !== user.password_hash) {
      return Response.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const now = Date.now();
    const token = randomHex(32);
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000;
    await env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').bind(token, user.id, expiresAt).run();

    const isPro = (user.plan === 'monthly' || user.plan === 'yearly') && user.plan_expires_at > now;
    const freeRemaining = Math.max(0, 2 - Number(user.free_videos_used || 0));

    return new Response(JSON.stringify({
      ok: true,
      user: { id: user.id, email: user.email, plan: user.plan, isPro, freeRemaining }
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `gro_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`
      }
    });
  } catch (err) {
    return Response.json({ error: 'Login failed.' }, { status: 500 });
  }
}
