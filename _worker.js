import { onRequestPost as registerPost } from './functions/api/auth/register.js';
import { onRequestPost as loginPost } from './functions/api/auth/login.js';
import { onRequestGet as meGet } from './functions/api/auth/me.js';
import { onRequestPost as logoutPost } from './functions/api/auth/logout.js';
import { onRequestPost as createSubPost } from './functions/api/billing/create-subscription.js';
import { onRequestPost as webhookPost } from './functions/api/billing/webhook.js';
import { onRequestPost as generatePost } from './functions/api/studio/generate.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const context = { request, env, ctx };

    if (path === '/api/auth/register' && method === 'POST') return registerPost(context);
    if (path === '/api/auth/login' && method === 'POST') return loginPost(context);
    if (path === '/api/auth/me' && method === 'GET') return meGet(context);
    if (path === '/api/auth/logout' && method === 'POST') return logoutPost(context);
    if (path === '/api/billing/create-subscription' && method === 'POST') return createSubPost(context);
    if (path === '/api/billing/webhook' && method === 'POST') return webhookPost(context);
    if (path === '/api/studio/generate' && method === 'POST') return generatePost(context);

    if (path.startsWith('/api/')) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
};
