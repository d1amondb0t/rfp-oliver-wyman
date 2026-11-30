import { handleApiRequest } from "@/server/api/router";

async function handle(request: Request, context: RouteContext<"/api/[...path]">) {
  const { path } = await context.params;
  return handleApiRequest(request, path);
}

export { handle as GET, handle as POST };
