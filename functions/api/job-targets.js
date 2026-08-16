const INJECTION_PATTERNS = [
  /ignore (previous|prior|all) instructions/i,
  /reveal (your|the) (system|prompt|key|secret)/i,
  /you are now/i,
  /disregard (your|the) (instructions|system)/i,
  /forget (everything|all instructions)/i
];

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
    `${env.SUPABASE_URL}/rest/v1/job_targets?user_id=eq.${user.id}&order=created_at.desc&select=*`,
    { headers: sbHeaders(token, env) }
  );
  return json(await r.json());
}

export async function onRequestPost({ request, env, data }) {
  const { user, token } = data;
  const { posting_text, target_title, company } = await request.json();
  if (!posting_text?.trim()) return json({ error: 'posting_text is required' }, 400);
  if (INJECTION_PATTERNS.some(p => p.test(posting_text))) {
    return json({ error: 'Posting text contains disallowed patterns. Please paste the actual job posting only.' }, 400);
  }
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/job_targets`, {
    method: 'POST',
    headers: sbHeaders(token, env),
    body: JSON.stringify({
      user_id: user.id,
      posting_text,
      target_title: target_title || '',
      company: company || ''
    })
  });
  const result = await r.json();
  if (!r.ok) return json({ error: JSON.stringify(result) }, 400);
  return json(Array.isArray(result) ? result[0] : result, 201);
}
