function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

function sbHeaders(token, env) {
  return {
    Authorization: `Bearer ${token}`,
    apikey: env.SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };
}

export async function onRequestGet({ env, data }) {
  const { user, token } = data;
  const r = await fetch(
    `${env.SUPABASE_URL}/rest/v1/work_history?user_id=eq.${user.id}&order=created_at.asc&select=*`,
    { headers: sbHeaders(token, env) }
  );
  return json(await r.json());
}

export async function onRequestPost({ request, env, data }) {
  const { user, token } = data;
  const body = await request.json();
  const { id: _id, user_id: _uid, created_at: _ca, ...safe } = body;
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/work_history`, {
    method: 'POST',
    headers: sbHeaders(token, env),
    body: JSON.stringify({ user_id: user.id, ...safe, updated_at: new Date().toISOString() })
  });
  const result = await r.json();
  if (!r.ok) return json({ error: JSON.stringify(result) }, 400);
  return json(Array.isArray(result) ? result[0] : result, 201);
}

export async function onRequestPut({ request, env, data }) {
  const { user, token } = data;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return json({ error: 'Missing id param' }, 400);
  const body = await request.json();
  const { id: _id, user_id: _uid, created_at: _ca, ...safe } = body;
  const r = await fetch(
    `${env.SUPABASE_URL}/rest/v1/work_history?id=eq.${id}&user_id=eq.${user.id}`,
    {
      method: 'PATCH',
      headers: sbHeaders(token, env),
      body: JSON.stringify({ ...safe, updated_at: new Date().toISOString() })
    }
  );
  const result = await r.json();
  if (!r.ok) return json({ error: JSON.stringify(result) }, 400);
  return json(Array.isArray(result) ? result[0] : result);
}

export async function onRequestDelete({ request, env, data }) {
  const { user, token } = data;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return json({ error: 'Missing id param' }, 400);
  const r = await fetch(
    `${env.SUPABASE_URL}/rest/v1/work_history?id=eq.${id}&user_id=eq.${user.id}`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${token}`, apikey: env.SUPABASE_ANON_KEY } }
  );
  return json({ deleted: r.ok }, r.ok ? 200 : 400);
}
