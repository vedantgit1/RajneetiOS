// Live political narrative feed for the War Desk — real Google News results,
// classified by Gemini into the fire/smolder/spark shape the UI expects.
import { narrativesHandler } from "./_lib/handlers.js";
import { createHandler } from "./_lib/vercel.js";

export default createHandler("GET", narrativesHandler);
