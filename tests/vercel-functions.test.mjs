// Exercises the root Vercel entrypoints exactly as Vercel invokes them:
// ESM resolution from the repo root, a Node-style req/res, no Express.
const mk = () => { const r = { code: 0, headers: {}, body: null, ended: false };
  r.setHeader = (k,v) => { r.headers[k]=v; }; r.status = (c) => { r.code=c; return r; };
  r.json = (b) => { r.body=b; return r; }; r.end = () => { r.ended=true; return r; }; return r; };
let f = 0;
for (const [name, method, input] of [
  ["health","GET",{}], ["narratives","GET",{state:"Goa"}], ["policy-radar","GET",{state:"Goa"}],
  ["ask","POST",{query:""}],
]) {
  const mod = await import(`../api/${name}.js`);
  const res = mk();
  await mod.default({ method, query: input, body: input }, res);
  const okStatus = name === "ask" ? 400 : 200;
  const pass = res.code === okStatus && res.body;
  if (!pass) f++;
  console.log(`${pass?"PASS":"FAIL"}  /api/${name} -> ${res.code} ${JSON.stringify(res.body).slice(0,90)}`);
}
// method guard
const ask = (await import("../api/ask.js")).default; const r = mk();
await ask({ method: "GET", query: {} }, r);
if (r.code === 405 && r.headers.Allow) console.log("PASS  /api/ask GET -> 405 with Allow header");
else { f++; console.log(`FAIL  method guard: ${r.code}`); }
console.log(f ? `\n${f} FAILURE(S)` : "\nALL PASS");
process.exit(f?1:0);
