import { getAuthenticatedUser } from '../auth/_utils.js';

// Connects to Identity-Preserving Image-to-Video + Lip-Sync API (e.g., fal.ai Kling 3.0 Pro / Wan 2.6 / OmniHuman)
export async function onRequestPost({ request, env }) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return Response.json({ error: 'Please create a free account or sign in to get 2 free trial videos.' }, { status: 401 });
  }

  // Enforce 2 free videos per user, then require ₹399/mo or ₹1,299/yr Unlimited
  if (!user.isPro && user.freeRemaining <= 0) {
    return Response.json(
      { error: 'You have used your 2 free trial videos! Subscribe to ₹399/mo or ₹1,299/yr for unlimited videos.' },
      { status: 403 }
    );
  }

  const { tool, prompt, actionCue, voice, imageUrl } = await request.json();

  // Build strict identity-preserving motion + dialogue prompt
  const identityPrompt = [
    'Keep the exact face, facial features, skin tone, hair, and identity of the person in the input image completely unchanged without morphing.',
    actionCue ? `Natural physical performance: ${actionCue}.` : 'Natural subtle head movement, blinking, and expressive body language.',
    prompt ? `Speaking naturally with accurate lip-sync: "${prompt}"` : ''
  ].filter(Boolean).join(' ');

  let videoUrl = null;
  let requestId = 'job_' + crypto.randomUUID();

  // Live API execution when FAL_KEY is configured in Cloudflare Secrets
  if (env.FAL_KEY && imageUrl) {
    const modelEndpoint = env.FAL_VIDEO_MODEL || 'fal-ai/kling-video/v3/pro/image-to-video';
    const falRes = await fetch(`https://queue.fal.run/${modelEndpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${env.FAL_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_url: imageUrl,
        prompt: identityPrompt,
        duration: '5',
        aspect_ratio: '9:16',
        generate_audio: true
      })
    });
    const falData = await falRes.json();
    if (!falRes.ok) {
      return Response.json({ error: falData.detail || 'AI video provider error.' }, { status: 502 });
    }
    requestId = falData.request_id || requestId;
    videoUrl = falData.video?.url || null;
  }

  // Deduct 1 free trial slot if user is on the free plan
  let updatedFreeRemaining = user.freeRemaining;
  if (!user.isPro) {
    await env.DB.prepare(
      'UPDATE users SET free_videos_used = free_videos_used + 1 WHERE id = ?'
    ).bind(user.user_id).run();
    updatedFreeRemaining = Math.max(0, user.freeRemaining - 1);
  }

  return Response.json({
    ok: true,
    job_id: requestId,
    tool,
    video_url: videoUrl,
    applied_prompt: identityPrompt,
    freeRemaining: updatedFreeRemaining,
    isPro: user.isPro,
    message: user.isPro
      ? 'Pro Unlimited video queued with identity lock!'
      : `Free trial video generated! (${updatedFreeRemaining} of 2 free videos left)`
  });
}
