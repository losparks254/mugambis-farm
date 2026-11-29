// supabase-client.js
// Initialises the Supabase client. Paste your URL + anon key below.

const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';       // ← paste from Step 1
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';                      // ← paste from Step 1

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true } }
);