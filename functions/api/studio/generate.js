import { getAuthenticatedUser } from '../auth/_utils.js';

export async function onRequestPost({ request, env }) {
  // 1. Server-side paywall verification (cannot be bypassed in DevTools)
  const user = await getAuthenticatedUser(request, env);
  if (!user || !user.isPro) {
    return Response.json(
      { error: 'Active ₹399/mo or ₹1,299/yr Unlimited subscription required.' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { tool, prompt, voice, imageBase64 } = body;

  // 2. Secure server-to-server AI execution (API keys stay hidden in Cloudflare Secrets)
  // Example hook for Talking Photo / Voice / Image generation:
  // if (tool === 'talking_video' && env.AI_VIDEO_API_KEY) { ... }

  return Response.json({
    ok: true,
    job_id: 'job_' + crypto.randomUUID(),
    tool,
    status: 'completed',
    message: 'Verified Pro Unlimited render authorized on server.'
  });
}
