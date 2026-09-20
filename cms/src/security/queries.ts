import type { CollectionBeforeOperationHook } from "payload";

export const PUBLIC_READ_LIMIT = 100;
export const limitPublicRead: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== "read" || req.user || req.payloadAPI !== "REST") return args;
  // Runs before Payload calculates pagination; overrides limit=0 and pagination=false.
  const readArgs = args as typeof args & { depth?: number; limit?: number; pagination?: boolean };
  readArgs.depth = typeof readArgs.depth === "number" && Number.isFinite(readArgs.depth)
    ? Math.max(0, Math.min(2, Math.floor(readArgs.depth))) : 2;
  readArgs.limit = typeof readArgs.limit === "number" && Number.isFinite(readArgs.limit) && readArgs.limit > 0
    ? Math.min(PUBLIC_READ_LIMIT, Math.floor(readArgs.limit) || 1) : PUBLIC_READ_LIMIT;
  readArgs.pagination = true;
  return readArgs;
};
