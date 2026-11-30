export type HttpMethod = "GET" | "POST";

export type RouteParams = Record<string, string>;

export type ApiHandler = (request: Request, params: RouteParams) => Promise<Response>;

export type ApiRoute = {
  method: HttpMethod;
  path: string;
  handler: ApiHandler;
};
