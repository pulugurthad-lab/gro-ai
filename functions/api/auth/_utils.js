export async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const saltBytes = Uint8Array.from(saltHex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function getAuthenticatedUser(request, env) {
  const token = getCookie(request, 'gro_session');
  if (!token || !env.DB) return null;
  const now = Date.now();
  const session = await env.DB.prepare(
    'SELECT s.user_id, u.email, u.plan, u.free_videos_used, u.plan_expires_at FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > ?'
  ).bind(token, now).first();
  if (!session) return null;
  const isPro = (session.plan === 'monthly' || session.plan === 'yearly') && session.plan_expires_at > now;
  const freeUsed = Number(session.free_videos_used || 0);
  const freeRemaining = Math.max(0, 2 - freeUsed);
  return { ...session, isPro, free_videos_used: freeUsed, freeRemaining };
}
