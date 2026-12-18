import { hashPassword, randomHex } from './_utils.js';

export async function onRequestPost({ request, env }) {
  try {
    const { email, password } = await request.json();
    if (!email || !password || password.length < 8) {
      return Response.json({ error: 'Valid email and password (min 8 chars) required.' }, { status: 400 });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(cleanEmail).first();
    if (existing) {
      return Response.json({ error: 'Account already exists. Please sign in.' }, { status: 409 });
    }

    const id = 'usr_' + randomHex(12);
    const salt = randomHex(16);
    const passwordHash = await hashPassword(password, salt);
    const now = Date.now();

    await env.DB.prepare(
      'INSERT INTO users (id, email, password_hash, salt, plan, free_videos_used, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
    ).bind(id, cleanEmail, passwordHash, salt, 'free', now).run();

    const token = randomHex(32);
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000;
    await env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').bind(token, id, expiresAt).run();

    return new Response(JSON.stringify({
      ok: true,
      user: { id, email: cleanEmail, plan: 'free', isPro: false, freeRemaining: 2 }
    }), {
      status: 201,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `gro_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`
      }
    });
  } catch (err) {
    return Response.json({
      error: 'DB Error: ' + (err?.message || String(err)) + ' | Has DB: ' + Boolean(env.DB)
    }, { status: 500 });
  }
}
