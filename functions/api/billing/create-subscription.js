import { getAuthenticatedUser } from '../auth/_utils.js';

export async function onRequestPost({ request, env }) {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return Response.json({ error: 'Please sign in before purchasing a plan.' }, { status: 401 });
  }

  const { plan } = await request.json();
  const planId = plan === 'yearly' ? env.RAZORPAY_YEARLY_PLAN_ID : env.RAZORPAY_MONTHLY_PLAN_ID;
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET || !planId) {
    return Response.json({ error: 'Razorpay environment variables not configured on server.' }, { status: 500 });
  }

  const authHeader = 'Basic ' + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
  const rzpRes = await fetch('https://api.razorpay.com/v1/subscriptions', {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      plan_id: planId,
      total_count: plan === 'yearly' ? 10 : 120,
      quantity: 1,
      customer_notify: 1,
      notes: {
        user_id: user.user_id,
        email: user.email,
        plan_type: plan
      }
    })
  });

  const data = await rzpRes.json();
  if (!rzpRes.ok) {
    return Response.json({ error: data.error?.description || 'Failed to create subscription.' }, { status: 400 });
  }

  return Response.json({
    subscription_id: data.id,
    razorpay_key_id: env.RAZORPAY_KEY_ID,
    user_email: user.email
  });
}
