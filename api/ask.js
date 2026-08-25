// Vercel serverless entrypoint. These live at the REPO ROOT because that is
// this project's Vercel Root Directory, and Vercel only turns files under the
// project root's /api into functions — files under app/api/ are never
// deployed from a root-directory project, no matter how they are rewritten.
// The implementation itself stays in app/api/_lib, shared with the local
// Express dev server.
import { askHandler } from "../app/api/_lib/handlers.js";
import { createHandler } from "../app/api/_lib/vercel.js";

export default createHandler("POST", askHandler);
