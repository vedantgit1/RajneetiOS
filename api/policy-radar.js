import { policyRadarHandler } from "../app/api/_lib/handlers.js";
import { createHandler } from "../app/api/_lib/vercel.js";

export default createHandler("GET", policyRadarHandler);
