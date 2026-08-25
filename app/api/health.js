import { healthHandler } from "./_lib/handlers.js";
import { createHandler } from "./_lib/vercel.js";

export default createHandler("GET", healthHandler);
