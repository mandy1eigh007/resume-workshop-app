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
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${user.id}&select=*`, {
    headers: sbHeaders(token, env)
  });
  const rows = await r.json();
  return json(rows[0] || null);
}

export async function onRequestPut({ request, env, data }) {
  const { user, token } = data;
  const body = await request.json();
  const { id: _id, created_at: _ca, ...safe } = body;
  safe.updated_at = new Date().toISOString();

  // POST with resolution=merge-duplicates is the correct PostgREST upsert path.
  // PUT filtered by id only updates existing rows; on first save (no row yet) it silently no-ops.
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/profiles`, {
    method: 'POST',
    headers: { ...sbHeaders(token, env), Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({ id: user.id, ...safe })
  });
  const result = await r.json();
  if (!r.ok) return json({ error: JSON.stringify(result) }, 400);
  return json(Array.isArray(result) ? result[0] : result);
}
