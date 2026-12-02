import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { addFriendInput, removeFriendInput, syncFriendStatsInput } from "./friends-inputs";

export const getFriends = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { getFriendsAction } = await import("./friends-actions");
  return getFriendsAction({ context });
});

export const addFriend = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(addFriendInput).handler(async ({ data, context }) => {
  const { addFriendAction } = await import("./friends-actions");
  return addFriendAction({ data, context });
});

export const removeFriend = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(removeFriendInput).handler(async ({ data, context }) => {
  const { removeFriendAction } = await import("./friends-actions");
  return removeFriendAction({ data, context });
});

export const syncFriendStats = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(syncFriendStatsInput).handler(async ({ data, context }) => {
  const { syncFriendStatsAction } = await import("./friends-actions");
  return syncFriendStatsAction({ data, context });
});
