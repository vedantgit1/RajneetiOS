// Thin Vercel (Node runtime) adapter around the framework-agnostic handlers
// in _lib/handlers.js.

function send(res, result) {
  for (const [key, value] of Object.entries(result.headers ?? {})) res.setHeader(key, value);
  res.status(result.status).json(result.body);
}

/**
 * Wrap a handler as a Vercel serverless function.
 * @param {"GET"|"POST"} method allowed HTTP method
 * @param {(input: any) => Promise<{status:number,headers?:object,body:any}>} run
 *        receives the parsed JSON body for POST, or the query object for GET
 */
export function createHandler(method, run) {
  return async function handler(req, res) {
    if (req.method === "OPTIONS") {
      res.setHeader("Allow", `${method}, OPTIONS`);
      return res.status(204).end();
    }
    if (req.method !== method) {
      res.setHeader("Allow", `${method}, OPTIONS`);
      return res.status(405).json({ error: `Method not allowed. Use ${method}.` });
    }

    let input;
    if (method === "POST") {
      // Vercel usually pre-parses JSON bodies, but not when the client omits
      // or misstates Content-Type — in that case req.body is a raw string.
      input = req.body;
      if (typeof input === "string") {
        try {
          input = input ? JSON.parse(input) : {};
        } catch {
          return res.status(400).json({ error: "Request body must be valid JSON." });
        }
      }
    } else {
      input = req.query ?? {};
    }

    try {
      send(res, await run(input));
    } catch (err) {
      // Nothing should reach here — handlers catch their own errors — but an
      // unhandled throw in a serverless function otherwise returns an opaque
      // 500 with no log line to debug from.
      console.error("[rajniti-api] unhandled handler error:", err?.stack || err);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}
