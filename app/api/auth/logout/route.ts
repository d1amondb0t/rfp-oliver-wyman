import { logOut } from "@/server/auth/accounts";

export async function POST() {
  await logOut();
  return new Response(null, { status: 204 });
}
