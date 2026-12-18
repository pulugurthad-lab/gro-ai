import { getAuthenticatedUser } from './_utils.js';

export async function onRequestGet({ request, env }) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) return Response.json({ authenticated: false }, { status: 200 });
  return Response.json({
    authenticated: true,
    user: {
      id: user.user_id,
      email: user.email,
      plan: user.plan,
      isPro: user.isPro,
      freeRemaining: user.freeRemaining,
      plan_expires_at: user.plan_expires_at
    }
  });
}
