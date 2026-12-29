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
  getActiveSupabaseUser,
  sendMagicLinkSignIn,
  signOutSupabase,
  syncLocalTeamsToSupabase,
  syncLocalWorkspaceToCloud,
  fetchRemotePoll,
} from './supabase-adapter';
