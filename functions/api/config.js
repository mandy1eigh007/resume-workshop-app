// Returns public Supabase config — anon key is safe to expose
export async function onRequestGet({ env }) {
  return new Response(JSON.stringify({
    supabase_url: env.SUPABASE_URL,
    supabase_anon_key: env.SUPABASE_ANON_KEY
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
