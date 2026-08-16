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

export async function onRequestGet({ request, env, data }) {
  const { user, token } = data;
  const url = new URL(request.url);
  const id  = url.searchParams.get('id');

  const filter = id
    ? `?id=eq.${id}&user_id=eq.${user.id}&select=*`
    : `?user_id=eq.${user.id}&order=created_at.desc&limit=20&select=id,job_target_id,model_used,created_at`;

  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/generated_documents${filter}`, {
    headers: sbHeaders(token, env)
  });
  const rows = await r.json();
  return json(id ? (rows[0] || null) : rows);
}
