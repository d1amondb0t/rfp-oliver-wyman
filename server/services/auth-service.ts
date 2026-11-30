import "server-only";
import * as accounts from "../auth/accounts";
import { assertAdminSetupToken } from "../auth/admin-setup-helper";
import { parseCredentials, parseNewAdmin, parseRegistration } from "../auth/auth-input-helper";
import { readJson } from "../http/request-helper";

export async function login(request: Request) {
  const credentials = parseCredentials(await readJson(request));
  return Response.json(await accounts.logIn(credentials));
}

export async function logout() {
  await accounts.logOut();
  return new Response(null, { status: 204 });
}

export async function register(request: Request) {
  const registration = parseRegistration(await readJson(request));
  return Response.json(await accounts.registerCustomer(registration), { status: 201 });
}

export async function createAdmin(request: Request) {
  assertAdminSetupToken(request);
  const admin = parseNewAdmin(await readJson(request));
  return Response.json(await accounts.createAdmin(admin), { status: 201 });
}
