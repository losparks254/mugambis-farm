/*
 * SUPABASE BACKEND ADAPTER — SINGLE-USER (one workspace per farmer)
 * Each user has exactly one farm_workspaces row, keyed by user_id.
 * RLS policies ensure auth.uid() = user_id, so no user can read another's data.
 *
 * Requires: window.supabaseClient (from supabase-client.js)
 */
window.MugambiBackend = {
  ready: true,

  async loadWorkspace() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) throw new Error('Not signed in');

    const { data, error } = await window.supabaseClient
      .from('farm_workspaces')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data?.data || null;
  },

  async saveWorkspace(workspaceData) {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) throw new Error('Not signed in');

    const { error } = await window.supabaseClient
      .from('farm_workspaces')
      .upsert(
        {
          user_id: user.id,
          data: workspaceData,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id' }
      );

    if (error) throw error;
  },

  async deleteAllWorkspaceData() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) throw new Error('Not signed in');

    const { error } = await window.supabaseClient
      .from('farm_workspaces')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;
  },

  async signOut() {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) throw error;
  }
};