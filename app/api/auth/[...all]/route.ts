import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Export the GET and POST handlers created by converting the Better Auth handler
export const { GET, POST } = toNextJsHandler(auth.handler);
