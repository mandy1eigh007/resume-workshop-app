function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function onRequestDelete({ env, data }) {
  const { user } = data;
  const uid = user.id;

  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: 'Account deletion not configured on this server.' }, 501);
  }

  const serviceHeaders = {
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    'Content-Type': 'application/json'
  };

  // Belt-and-suspenders delete (FK cascades cover most of this)
  await Promise.allSettled([
    fetch(`${env.SUPABASE_URL}/rest/v1/generated_documents?user_id=eq.${uid}`, { method: 'DELETE', headers: serviceHeaders }),
    fetch(`${env.SUPABASE_URL}/rest/v1/job_targets?user_id=eq.${uid}`,         { method: 'DELETE', headers: serviceHeaders }),
    fetch(`${env.SUPABASE_URL}/rest/v1/career_summaries?user_id=eq.${uid}`,    { method: 'DELETE', headers: serviceHeaders }),
    fetch(`${env.SUPABASE_URL}/rest/v1/work_history?user_id=eq.${uid}`,        { method: 'DELETE', headers: serviceHeaders })
  ]);

  await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${uid}`, { method: 'DELETE', headers: serviceHeaders });

  const authResp = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${uid}`, {
    method: 'DELETE',
    headers: serviceHeaders
  });

  if (!authResp.ok) {
    return json({ error: 'Data deleted but auth account deletion failed. Contact support.' }, 500);
  }

  return json({ deleted: true, message: 'All your data and account have been deleted.' });
}
