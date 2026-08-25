// Live policy/scheme radar — real Google News results for government orders,
// schemes, and yojanas relevant to this office's state.
import { policyRadarHandler } from "./_lib/handlers.js";
import { createHandler } from "./_lib/vercel.js";

export default createHandler("GET", policyRadarHandler);
