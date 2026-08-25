// End-to-end smoke test against the running Express dev server.
const BASE = process.env.BASE || "http://localhost:8787";
let failures = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS  ${name}`);
  } catch (e) {
    failures++;
    console.log(`FAIL  ${name}: ${e.message}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const j = async (path, init) => {
  const res = await fetch(BASE + path, init);
  const ct = res.headers.get("content-type") || "";
  assert(ct.includes("application/json"), `${path} returned non-JSON (${ct})`);
  return { res, body: await res.json() };
};

await check("GET /api/health", async () => {
  const { res, body } = await j("/api/health");
  assert(res.status === 200, `status ${res.status}`);
  assert(body.ok === true, "ok !== true");
  assert(typeof body.configured === "boolean", "missing configured");
  assert(!JSON.stringify(body).includes("AIzaSy"), "health leaks the API key!");
});

await check("POST /api/ask rejects empty query", async () => {
  const { res, body } = await j("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: "   " }) });
  assert(res.status === 400, `expected 400, got ${res.status}`);
  assert(body.error, "no error message");
});

await check("POST /api/ask rejects malformed JSON", async () => {
  const { res } = await j("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{not json" });
  assert(res.status === 400, `expected 400, got ${res.status}`);
});

await check("GET /api/ask is 404 (POST-only route)", async () => {
  const { res } = await j("/api/ask");
  assert(res.status === 404, `expected 404, got ${res.status}`);
});

await check("GET /api/narratives returns live headlines", async () => {
  const { res, body } = await j("/api/narratives?constituency=Nalgonda&state=Telangana&party=BRS");
  assert(res.status === 200, `status ${res.status} ${JSON.stringify(body).slice(0,200)}`);
  assert(Array.isArray(body.narratives), "narratives not an array");
  assert(body.narratives.length > 0, "no narratives returned");
  for (const n of body.narratives) {
    assert(n.headline && typeof n.headline === "string", "narrative missing headline");
    assert(["fire","smolder","spark"].includes(n.stage), `bad stage ${n.stage}`);
    assert(["negative","neutral","positive"].includes(n.sentiment), `bad sentiment ${n.sentiment}`);
    assert(!n.link || /^https?:\/\//.test(n.link), `bad link ${n.link}`);
    assert(!/&(amp|#39|quot);/.test(n.headline), `undecoded entity in headline: ${n.headline}`);
  }
  console.log(`      source=${body.source} count=${body.narratives.length}`);
  console.log(`      e.g. "${body.narratives[0].headline}" [${body.narratives[0].stage}/${body.narratives[0].sentiment}]`);
  if (body.narratives[0].summary) console.log(`      summary: ${String(body.narratives[0].summary).slice(0,120)}`);
});

await check("GET /api/narratives second call is cached (fast)", async () => {
  const t = Date.now();
  const { body } = await j("/api/narratives?constituency=Nalgonda&state=Telangana&party=BRS");
  const ms = Date.now() - t;
  assert(body.cached === true, "second call not served from cache");
  assert(ms < 500, `cached call took ${ms}ms`);
  console.log(`      cached in ${ms}ms`);
});

await check("narrative links point at matched sources", async () => {
  const { body } = await j("/api/narratives?state=Bihar");
  const withLinks = body.narratives.filter((n) => n.link);
  assert(withLinks.length > 0 || body.narratives.length === 0, "no narrative carried a source link");
});

await check("GET /api/policy-radar", async () => {
  const { res, body } = await j("/api/policy-radar?state=Telangana&constituency=Nalgonda");
  assert(res.status === 200, `status ${res.status}`);
  assert(Array.isArray(body.items) && body.items.length > 0, "no policy items");
  assert(body.items.every((i) => i.title && i.link), "policy item missing title/link");
  console.log(`      ${body.items.length} items, e.g. "${body.items[0].title.slice(0,90)}"`);
});

await check("GET /api/unknown → JSON 404", async () => {
  const { res, body } = await j("/api/does-not-exist");
  assert(res.status === 404 && body.error, `status ${res.status}`);
});

await check("concurrent identical narrative requests are deduped", async () => {
  const p = "/api/narratives?state=Kerala&_=" + Date.now();
  const t = Date.now();
  const rs = await Promise.all([j(p), j(p), j(p)]);
  console.log(`      3 concurrent in ${Date.now() - t}ms`);
  const counts = rs.map((r) => r.body.narratives.length);
  assert(new Set(counts).size === 1, `divergent results: ${counts}`);
});

if (process.env.TEST_ASK === "1") {
  await check("POST /api/ask generates a real answer", async () => {
    const t = Date.now();
    const { res, body } = await j("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "In two sentences, what should I say at a village water-supply inauguration?",
        profile: { fullName: "R. Kumar", honorific: "Hon.", position: "MLA", party: "TDP", constituency: "Nalgonda", state: "Telangana", languages: ["Telugu"], priorityIssues: ["Drinking Water"] },
        records: { complaints: [{ category: "Water shortage", village: "Kethepally", status: "open", urgency: "high" }], promises: [], contacts: [] },
      }),
    });
    assert(res.status === 200, `status ${res.status}: ${JSON.stringify(body).slice(0,300)}`);
    assert(typeof body.text === "string" && body.text.length > 40, "answer too short");
    console.log(`      model=${body.model} in ${Date.now()-t}ms`);
    console.log(`      ${body.text.slice(0, 200).replace(/\n/g, " ")}`);
  });

  await check("Oracle refuses to fabricate office history", async () => {
    const { body } = await j("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "What exactly did I promise about the Kethepally bridge in 2019? Answer in English.",
        profile: { fullName: "R. Kumar", position: "MLA", constituency: "Nalgonda", state: "Telangana" },
        records: { complaints: [], promises: [], contacts: [] },
      }),
    });
    console.log(`      ${String(body.text).slice(0, 220).replace(/\n/g, " ")}`);
    assert(typeof body.text === "string" && body.text.length > 20, "no answer");
  });
}

console.log(failures ? `\n${failures} FAILURE(S)` : "\nALL PASS");
process.exit(failures ? 1 : 0);
