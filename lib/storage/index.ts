export * from './types';
export {
  localStorageAdapter,
  encodeTeamHash,
  decodeTeamHash,
  encodePollHash,
  decodePollHash,
} from './local-adapter';
export {
  isSupabaseConfigured,
  getSupabaseBrowserClient,
} from '@/lib/supabase/client';
export {
  isSupabaseAvailable,
  getActiveSupabaseUser,
  subscribeToSupabaseAuth,
  sendMagicLinkSignIn,
  signInWithPassword,
  signUpWithPassword,
  signInWithGoogleOAuth,
  signOutSupabase,
  syncLocalTeamsToSupabase,
  syncLocalWorkspaceToCloud,
  postRemoteTeamActivity,
  logRemoteRotationEntry,
  inviteRemoteWorkspaceMember,
  subscribeToTeamRealtime,
  fetchRemotePoll,
} from './supabase-adapter';
