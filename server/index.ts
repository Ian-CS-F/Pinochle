// Supabase Edge Function "pinochle": the only thing that can read or write the game tables.
import { createClient } from "npm:@supabase/supabase-js@2";
import { handle, UserError } from "./room.js";
import { plausible } from "./record.js";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, KEY, { auth: { persistSession: false } });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const check = (error: unknown) => { if (error) throw error; };

// Tells everyone at the table that something changed. It carries no card information.
async function announce(code: string, v: number) {
  try {
    await fetch(`${URL_}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({ messages: [{ topic: `pinochle-${code}`, event: "v", payload: { v }, private: false }] }),
    });
  } catch (_) { /* players also poll, so a missed announcement only causes a short delay */ }
}

const store = {
  async roomAvailable() {
    const old = new Date(Date.now() - 3 * 864e5).toISOString();
    check((await db.from("pinochle_rooms").delete().lt("updated_at", old)).error);
    const { count, error } = await db.from("pinochle_rooms").select("code", { count: "exact", head: true });
    check(error);
    return (count ?? 0) < 300;
  },
  async insert(code: string, state: unknown) {
    const { error } = await db.from("pinochle_rooms").insert({ code, version: 1, state });
    if (error?.code === "23505") return false;
    check(error);
    return true;
  },
  async get(code: string) {
    const { data, error } = await db.from("pinochle_rooms").select("version,state").eq("code", code).maybeSingle();
    check(error);
    return data;
  },
  async save(code: string, version: number, state: unknown) {
    const { data, error } = await db.from("pinochle_rooms")
      .update({ state, version: version + 1, updated_at: new Date().toISOString() })
      .eq("code", code).eq("version", version).select("version");
    check(error);
    if (!data?.length) return false;
    await announce(code, version + 1);
    return true;
  },
  // A lost record must never interrupt a game
  async record(hex: string | null) {
    if (!hex) return;
    const { error } = await db.from("pinochle_hands").insert({ rec: `\\x${hex}` });
    if (error) console.error("record", error);
  },
  async remove(code: string) { check((await db.from("pinochle_rooms").delete().eq("code", code)).error); },
  async touch(code: string, seat: number) {
    check((await db.from("pinochle_seen").upsert({ code, seat, seen_at: new Date().toISOString() })).error);
  },
  async seen(code: string) {
    const { data, error } = await db.from("pinochle_seen").select("seat,seen_at").eq("code", code);
    check(error);
    return Object.fromEntries((data ?? []).map((r) => [r.seat, Date.parse(r.seen_at)]));
  },
};

Deno.serve(async (req) => {
  const send = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return send({ error: "Pinochle server is running." }, 405);
  try {
    const text = await req.text();
    if (text.length > 4000) return send({ error: "Request too large." }, 413);
    const body = JSON.parse(text);
    if (body?.op === "record") { // hands from games against bots, which are played in the browser
      const hands = Array.isArray(body.hands) ? body.hands.slice(0, 50).filter(plausible) : [];
      const { data, error } = await db.from("pinochle_hands").select("id").order("id", { ascending: false }).limit(1);
      check(error);
      if (hands.length && (data?.[0]?.id ?? 0) < 500000) {
        check((await db.from("pinochle_hands").insert(hands.map((h: string) => ({ rec: `\\x${h}` })))).error);
      }
      return send({ saved: hands.length });
    }
    return send(await handle(store, body));
  } catch (e) {
    if (e instanceof UserError) return send({ error: e.message }, 400);
    if (e instanceof SyntaxError) return send({ error: "Bad request." }, 400);
    console.error(e);
    return send({ error: "The server had a problem. Try again." }, 500);
  }
});
