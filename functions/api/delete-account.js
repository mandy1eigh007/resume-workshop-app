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

  // Delete application data in dependency order (children before parents).
  // Fail closed: if any delete fails, stop before touching the auth user.
  const tableOps = [
    { table: 'generated_documents', filter: `user_id=eq.${uid}` },
    { table: 'job_targets',         filter: `user_id=eq.${uid}` },
    { table: 'career_summaries',    filter: `user_id=eq.${uid}` },
    { table: 'work_history',        filter: `user_id=eq.${uid}` },
    { table: 'profiles',            filter: `id=eq.${uid}` }
  ];

  for (const op of tableOps) {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${op.table}?${op.filter}`, {
      method: 'DELETE',
      headers: serviceHeaders
    });
    if (!r.ok) {
      return json({
        error: `Failed to delete data from ${op.table}. Account was not deleted. Contact support.`
      }, 500);
    }
  }

  // All application data confirmed deleted — now delete auth user (cascades any remaining refs).
  const authResp = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${uid}`, {
    method: 'DELETE',
    headers: serviceHeaders
  });

  if (!authResp.ok) {
    return json({
      error: 'Application data was deleted but the auth account could not be removed. Contact support.'
    }, 500);
  }

  return json({ deleted: true, message: 'All your data and account have been deleted.' });
}
