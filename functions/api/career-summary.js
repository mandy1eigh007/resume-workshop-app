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
    `${env.SUPABASE_URL}/rest/v1/career_summaries?user_id=eq.${user.id}&order=created_at.desc&limit=1&select=*`,
    { headers: sbHeaders(token, env) }
  );
  const rows = await r.json();
  return json(rows[0] || null);
}

export async function onRequestPost({ request, env, data }) {
  const { user, token } = data;
  const { summary_text, source_hash } = await request.json();
  if (!summary_text?.trim()) return json({ error: 'summary_text is required' }, 400);
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/career_summaries`, {
    method: 'POST',
    headers: sbHeaders(token, env),
    body: JSON.stringify({ user_id: user.id, summary_text, source_hash: source_hash || '' })
  });
  const result = await r.json();
  if (!r.ok) return json({ error: JSON.stringify(result) }, 400);
  return json(Array.isArray(result) ? result[0] : result, 201);
}
