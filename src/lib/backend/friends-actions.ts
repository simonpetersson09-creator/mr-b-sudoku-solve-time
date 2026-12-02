import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { cleanFriendStats, type FriendStats } from "./friends-inputs";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
export type FriendRow = { id: string; name: string; stats: FriendStats; updatedAt: string | null };

const CODES = ["friend_not_found", "friend_self", "friend_limit", "friend_rate_limited"] as const;
/** Database errors become stable codes; details stay on the server. */
const fail = (error: { message?: string }): never => {
  const code = CODES.find((c) => error.message?.includes(c));
  throw new Error(`err:${code ?? "bad_action"}`);
};

export async function getFriendsAction({ context }: { context: Ctx }) {
  const { data: code, error: codeError } = await context.supabase.rpc("friends_my_code");
  if (codeError) fail(codeError);
  const { data, error } = await context.supabase.rpc("friends_list");
  if (error) fail(error);
  const friends: FriendRow[] = (data ?? []).map((r) => ({ id: r.friend_id, name: r.display_name, stats: cleanFriendStats(r.stats), updatedAt: r.updated_at }));
  return { code: String(code ?? ""), friends };
}
export async function addFriendAction({ data, context }: { data: { code: string }; context: Ctx }) {
  const { error } = await context.supabase.rpc("friends_add", { _code: data.code });
  if (error) fail(error);
  return getFriendsAction({ context });
}
export async function removeFriendAction({ data, context }: { data: { friendId: string }; context: Ctx }) {
  const { error } = await context.supabase.rpc("friends_remove", { _friend: data.friendId });
  if (error) fail(error);
  return getFriendsAction({ context });
}
export async function syncFriendStatsAction({ data, context }: { data: { stats: FriendStats }; context: Ctx }) {
  const { error } = await context.supabase.rpc("friends_sync_stats", { _stats: data.stats as Json });
  if (error) fail(error);
  return { ok: true };
}
