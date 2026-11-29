// supabase-client.js
// Initialises the Supabase client. Paste your URL + anon key below.

const SUPABASE_URL = 'https://rfysiqelsvieburfayfb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_lmmvdobm5IgxcScxiNrjHQ_4C383lMI';

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true } }
);