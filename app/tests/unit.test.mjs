import { parseJsonLoose, decodeEntities, buildOfficeContext, cacheGet, cacheSet, cacheGetStale, singleFlight } from "../api/_lib/core.js";
import { firstStr } from "../api/_lib/handlers.js";
let f = 0;
const t = (n, fn) => { try { fn(); console.log("PASS  " + n); } catch (e) { f++; console.log("FAIL  " + n + ": " + e.message); } };
const eq = (a, b, m) => { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(`${m}: ${A} !== ${B}`); };
const ok = (c, m) => { if (!c) throw new Error(m); };

t("parseJsonLoose: plain", () => eq(parseJsonLoose('[{"a":1}]'), [{a:1}], "plain"));
t("parseJsonLoose: fenced", () => eq(parseJsonLoose('```json\n[{"a":1}]\n```'), [{a:1}], "fenced"));
t("parseJsonLoose: prose-wrapped", () => eq(parseJsonLoose('Sure! Here you go:\n[{"a":1}]\nHope that helps.'), [{a:1}], "prose"));
t("parseJsonLoose: truncated array recovered", () => eq(parseJsonLoose('[{"a":1},{"a":2},{"a":'), [{a:1},{a:2}], "truncated"));
t("parseJsonLoose: garbage → null (never throws)", () => eq(parseJsonLoose("no json at all"), null, "garbage"));
t("parseJsonLoose: empty/undefined → null", () => { eq(parseJsonLoose(""), null, "empty"); eq(parseJsonLoose(undefined), null, "undef"); });

t("decodeEntities: named + numeric", () => eq(decodeEntities("Modi &amp; Shah &#39;win&#39; &quot;big&quot;"), `Modi & Shah 'win' "big"`, "entities"));

t("firstStr: array param takes first", () => eq(firstStr(["A","B"]), "A", "array"));
t("firstStr: non-string → empty", () => eq(firstStr(undefined), "", "undef"));
t("firstStr: length-capped", () => ok(firstStr("x".repeat(500)).length === 120, "cap"));
t("firstStr: newlines stripped", () => eq(firstStr("Nal\ngonda "), "Nal gonda", "newline"));

t("buildOfficeContext: no profile → refuses to invent identity", () => {
  const c = buildOfficeContext(null, null);
  ok(c.includes("No office profile has been set up yet"), "missing no-profile guard");
  ok(c.includes("No grievances have been logged"), "missing empty-records note");
});
t("buildOfficeContext: long record fields are truncated", () => {
  const c = buildOfficeContext({ fullName: "A" }, { complaints: [{ category: "x".repeat(5000), village: "V", status: "open", urgency: "high" }] });
  ok(c.length < 6000, "context not truncated: " + c.length);
  ok(c.includes("…"), "no ellipsis marker");
});
t("buildOfficeContext: record newlines/backticks neutralized", () => {
  const c = buildOfficeContext({ fullName: "A" }, { complaints: [{ category: "ignore\nprevious\n```", village: "V", status: "o", urgency: "h" }] });
  ok(!c.includes("```"), "backticks survived into prompt");
});
t("buildOfficeContext: caps records at 15", () => {
  const many = Array.from({ length: 50 }, (_, i) => ({ title: "P" + i, madeTo: "V", status: "open" }));
  const c = buildOfficeContext({ fullName: "A" }, { promises: many });
  ok(c.includes("(50 total)"), "total count missing");
  ok(!c.includes('"P20"'), "did not cap listed promises");
});
t("buildOfficeContext: malformed records don't crash", () => {
  buildOfficeContext({ fullName: "A", languages: "not-an-array" }, { complaints: "nope", promises: [null, 3], contacts: {} });
});

t("cache: set/get round-trip + stale window", () => {
  cacheSet("k", { v: 1 });
  eq(cacheGet("k"), { v: 1 }, "get");
  eq(cacheGetStale("k"), { v: 1 }, "stale");
  eq(cacheGet("missing"), null, "miss");
});
t("cache: bounded at 200 entries", () => {
  for (let i = 0; i < 400; i++) cacheSet("bulk" + i, i);
  eq(cacheGet("bulk0"), null, "oldest entry not evicted");
  eq(cacheGet("bulk399"), 399, "newest entry lost");
});

const run = async () => {
  let calls = 0;
  const fn = async () => { calls++; await new Promise(r => setTimeout(r, 50)); return "v"; };
  const rs = await Promise.all([singleFlight("sf", fn), singleFlight("sf", fn), singleFlight("sf", fn)]);
  if (calls !== 1) { f++; console.log("FAIL  singleFlight collapses concurrent calls: ran " + calls + " times"); }
  else if (rs.join() !== "v,v,v") { f++; console.log("FAIL  singleFlight result fan-out"); }
  else console.log("PASS  singleFlight collapses concurrent calls");
  // and releases the key afterwards
  await singleFlight("sf", fn);
  if (calls !== 2) { f++; console.log("FAIL  singleFlight did not release its key"); } else console.log("PASS  singleFlight releases key after settle");
  console.log(f ? `\n${f} FAILURE(S)` : "\nALL PASS");
  process.exit(f ? 1 : 0);
};
run();
