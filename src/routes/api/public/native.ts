import { createFileRoute } from "@tanstack/react-router";
import { timed } from "@/lib/backend/server-timing";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { allowedNativeOrigin } from "@/lib/native/origin";
import { BodyTooLarge, readNativeBody, MAX_NATIVE_ACTION_BYTES } from '@/lib/backend/bounded-body';

function cors(request: Request) {
  const origin = request.headers.get("origin");
  return new Headers({ "Cache-Control": "no-store", "Vary": "Origin", ...(allowedNativeOrigin(origin) && origin ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type" } : {}) });
}
export const Route = createFileRoute("/api/public/native")({ server: { handlers: {
  OPTIONS: ({ request }) => new Response(null, { status: allowedNativeOrigin(request.headers.get("origin")) ? 204 : 403, headers: cors(request) }),
  POST: async ({ request }) => {
    const headers = cors(request);
    const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
    const callerOrigin = request.headers.get("origin");
    if (callerOrigin && callerOrigin !== new URL(request.url).origin && !allowedNativeOrigin(callerOrigin)) return reply({ error: "err:forbidden" }, 403);
    const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return reply({ error: "err:forbidden" }, 401);
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) return reply({ error: "err:missing" }, 503);
    const db = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: userData, error } = await db.auth.getUser(token);
    if (error || !userData.user) return reply({ error: "err:forbidden" }, 401);
    const context = { supabase: db, userId: userData.user.id };
    try {
      const { text: raw, bytes } = await readNativeBody(request);
      const body = JSON.parse(raw) as { operation?: unknown; data?: unknown };
      // Only a profile picture carries a bigger body; every other operation stays small.
      if (body.operation !== "setAvatar" && bytes > MAX_NATIVE_ACTION_BYTES) return reply({ error: "err:bad_action" }, 413);
      const actions = await import("@/lib/backend/online-actions");
      const inputs = await import("@/lib/backend/online-inputs");
      switch (body.operation) {
        case "getMe": return reply(await timed("getMe", () => actions.getMeAction({ context })));
        case "setAvatar": return reply(await timed("setAvatar", () => actions.setAvatarAction({ data: inputs.setAvatarInput(body.data as Parameters<typeof inputs.setAvatarInput>[0]), context })));
        case "deletePlayerData": return reply(await timed("deletePlayerData", () => actions.deletePlayerDataAction({ data: inputs.deleteDataInput(body.data), context })));
        case "updateProfile": return reply(await timed("updateProfile", () => actions.updateProfileAction({ data: inputs.updateProfileInput(body.data as Parameters<typeof inputs.updateProfileInput>[0]), context })));
        case "logEvent": return reply(await timed("logEvent", () => actions.logEventAction({ data: inputs.logEventInput(body.data as Parameters<typeof inputs.logEventInput>[0]), context })));
        case "adminOverview": return reply(await timed("adminOverview", () => actions.adminOverviewAction({ context })));
        case "hubAdminOverview": {
          const token = body.data && typeof body.data === "object" && "token" in body.data ? body.data.token : undefined;
          const { verifyHubToken } = await import("@/lib/backend/hub-token");
          if (!(await verifyHubToken(token, process.env["HUB_SHARED_SECRET"]))) throw new Error("err:forbidden");
          return reply(await timed("adminOverview", () => actions.adminOverviewData()));
        }
        case "adminAdDiagnostics": return reply(await actions.adminAdDiagnosticsAction({ context }));
        case "adminPinLogin": return reply(await timed("adminPinLogin", () => actions.adminPinLoginAction({ data: inputs.adminPinInput(body.data as Parameters<typeof inputs.adminPinInput>[0]), context })));
        case "getMonthlyMostActive": {
          const { data, error } = await context.supabase.rpc("get_monthly_most_active", { _limit: 10 });
          if (error) throw new Error("err:bad_action");
          return reply({ me: context.userId, rows: data ?? [] });
        }
        case "getFriends": case "addFriend": case "removeFriend": case "syncFriendStats": {
          const fa = await import("@/lib/backend/friends-actions");
          const fi = await import("@/lib/backend/friends-inputs");
          if (body.operation === "getFriends") return reply(await fa.getFriendsAction({ context }));
          if (body.operation === "addFriend") return reply(await fa.addFriendAction({ data: fi.addFriendInput(body.data as { code: string }), context }));
          if (body.operation === "removeFriend") return reply(await fa.removeFriendAction({ data: fi.removeFriendInput(body.data as { friendId: string }), context }));
          return reply(await fa.syncFriendStatsAction({ data: fi.syncFriendStatsInput(body.data as { stats: unknown }), context }));
        }
        default: return reply({ error: "err:bad_action" }, 400);
      }
    } catch (error) {
      if (error instanceof BodyTooLarge) return reply({ error: 'err:bad_action' }, 413);
      const message = error instanceof Error && /^err:[a-z_]+$/.test(error.message) ? error.message : "err:bad_action";
      return reply({ error: message }, message === "err:forbidden" ? 403 : 400);
    }
  },
} } });
